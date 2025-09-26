/**
 * 归因配置
 * 需要手动填写的参数不能为空，需要与运营同步
 */
export var trackConfig = {
    /**
     * 是否开启归因平台小游戏
     */
    trackSwitch: false,
   /**
     * 归因平台渠道号，手动填写
     */
    trackChannelId: "",
    /**
    * 归因平台appkey,手动填写
    */
    trackAppKey: "",
    /**
    * 追踪设备ID，运行时赋值
    */
    trackDeviceId: null,
   /**
     * 归因平台小游戏唯一标识
     */
    trackOpenId: null,
    /**
     * 归因平台小游戏来源
     */
     deviceSource: null,
    /**
     * 归因平台token
     */
     trackToken: null,     
     /**
      * 参数
      */
     trackParams:null
}
