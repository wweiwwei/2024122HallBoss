
export interface GameInterface {

  /**
   * 登录
   * @param callBack 登录结果回调
   */
  login(callBack?: Function): void

  /**
   * 设置SDK登出监听
   * @param callBack SDK登出回调，此处应回到登录界面重新调用登录。
   */
  setLogoutListener(callBack: Function): void

  /**
   * 支付接口。注意：在小程序平台为创建订单接口，支付需要CP自己实现。
   * @param params 支付参数
   */
  pay(params: string): void

  /**
   * 设置支付，补单回调
   * @param callBack 支付,补单查询结果回调
   */
  setPayListener(callBack: Function): void

  /**
   * 支付成功，下发道具后调用此接口。网游忽略此接口，单机有内购必接。
   * @param orderID 订单号
   */
  setPropDeliveredComplete(orderID: string): void

  /**
   * 上报角色信息
   * @param info 角色信息
   */
  submitExtraData(info: string): void

  /**
   * 礼包兑换
   * @param code 兑换码
   * @param callBack 礼包兑换结果回调
   */
  exchangeGift(code: string, callBack: Function): void

  /**
   * 退出游戏
   * @param useGameStyle 是否使用游戏自身的退出弹窗
   * @param callBack useGameStyle传入true表示使用游戏的退出弹窗,在这个回调方法里实现，反之则使用SDK默认退出，无需处理。
   */
  exitGame(useGameStyle: boolean, callBack?: Function): void

  /**
   * 自定义事件上报
   * @param name 事件名称
   * @param event 具体事件,多个参数用json拼接
   */
  customEvent(name: string, event?: string): void

  /**
   * 手机震动
   * @param milliseconds 震动时间，单位：毫秒
   */
  shock(milliseconds: number): void

  /**
   * 展示banner广告
   * 
   * @param position banner展示位置。1：底部，2：顶部
   */
  showBanner(position: number): void

  /**
   * 隐藏banner广告
   */
  hideBanner(): void

  /**
   * 展示开屏广告
   */
  showSplash(): void

  /**
   * 展示插屏,包含普通插屏，原生插屏和插屏视频
   */
  showInters(): void

  /**
   * 展示原生大图广告
   */
  showBigNative(): void

  /**
   * 隐藏原生大图广告
   */
  hideBigNative(): void

  /**
   * 展示激励视频
   */
  showVideo(callBack: Function): boolean

  /**
   * 保留方法，扩展MARSDK其他接口
   * @param methodName 调用到原生的方法名，支持CP自己扩展其他接口
   * @param callBack 调用该扩展方法的回调
   * @param params 调用该扩展方法的参数，传string类型
   * @return 返回值类型只支持string,number,boolean
   */
  extensionSupport(methodName: string, callBack: Function, ...params: any): any
}
