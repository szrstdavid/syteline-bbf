/**
 * 全局配置
 * 修改 SyteLine 地址、CPJ 配置名、账号密码都在这里
 */
export const config = {
  syteline: {
    /**
     * SyteLine RESTv2 基础路径
     * 对应 Swagger: https://erp.kolbcn.cn:6600/IDORequestService/ido/api-docs/
     */
    baseUrl: 'https://erp.kolbcn.cn:6600/IDORequestService/ido',

    /**
     * Token 接口中的 {config} 参数
     * GET /token/{config}/{username}/{password}
     */
    configName: 'csi_app_kolbhz',

    /**
     * SyteLine 登录账号
     * 建议生产环境改用环境变量
     */
    username: 'bingo',
    password: 'Bingo@1234'
  },

  server: {
    /** BBF 服务监听端口 */
    port: 3000
  }
} as const;