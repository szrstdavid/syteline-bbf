import nock from 'nock';
import { syteLineClient } from '../../src/syteline/client';
import { config } from '../../src/config';

// Ensure no real HTTP calls leak
beforeAll(() => {
  nock.disableNetConnect();
});

afterAll(() => {
  nock.enableNetConnect();
});

afterEach(() => {
  nock.cleanAll();
  // reset token
  syteLineClient.clearToken();
});

describe('SyteLineClient (integration with nock)', () => {
  test('loadCollection - success path', async () => {
    const base = config.syteline.baseUrl;

    // token
    nock(base)
      .get(uri => uri.startsWith(`/token/`))
      .reply(200, { Success: true, Token: 'token-1' });

    // load
    nock(base)
      .get('/load/SLCustomers')
      .query(true)
      .reply(200, {
        Success: true,
        Items: [{ CustNum: 'C001', Name: 'ACME' }],
        MoreRowsExist: false
      });

    const res = await syteLineClient.loadCollection('SLCustomers', { properties: ['CustNum', 'Name'] });

    expect(res.Success).toBe(true);
    expect(res.Items).toHaveLength(1);
    expect(res.Items[0].CustNum).toBe('C001');
  });

  test('401 triggers relogin and retry', async () => {
    const base = config.syteline.baseUrl;

    // first login
    nock(base)
      .get(uri => uri.startsWith(`/token/`))
      .reply(200, { Success: true, Token: 'token-old' });

    // first load attempt -> 401
    nock(base)
      .get('/load/SLCustomers')
      .query(true)
      .reply(401, 'Unauthorized');

    // second login after 401
    nock(base)
      .get(uri => uri.startsWith(`/token/`))
      .reply(200, { Success: true, Token: 'token-new' });

    // retried load -> success
    nock(base)
      .get('/load/SLCustomers')
      .query(true)
      .reply(200, {
        Success: true,
        Items: [{ CustNum: 'C002', Name: 'RetryCorp' }],
        MoreRowsExist: false
      });

    const res = await syteLineClient.loadCollection('SLCustomers', { properties: ['CustNum', 'Name'] });

    expect(res.Success).toBe(true);
    expect(res.Items[0].CustNum).toBe('C002');
  });

  test('retries on 503 then succeeds', async () => {
    const base = config.syteline.baseUrl;

    // login
    nock(base)
      .get(uri => uri.startsWith(`/token/`))
      .reply(200, { Success: true, Token: 'token-1' });

    // first load -> 503
    nock(base)
      .get('/load/SLCustomers')
      .query(true)
      .reply(503, 'Server Error');

    // second load -> success
    nock(base)
      .get('/load/SLCustomers')
      .query(true)
      .reply(200, {
        Success: true,
        Items: [{ CustNum: 'C003', Name: 'RecoverInc' }],
        MoreRowsExist: false
      });

    const res = await syteLineClient.loadCollection('SLCustomers', { properties: ['CustNum', 'Name'] });

    expect(res.Success).toBe(true);
    expect(res.Items[0].CustNum).toBe('C003');
  }, 10000);
});
