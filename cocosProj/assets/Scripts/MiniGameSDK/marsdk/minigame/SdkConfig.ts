/**
 * 小游戏平台配置
 * 需要手动填写的参数不能为空，需要与运营同步
 */
export var sdkConfig = {
    /**
     * 是否为美团小游戏，由于cocos不能打包美团，美团小游戏使用微信或字节的资源打包。
     */
    isMeiTuan: true,
    /**
     * 是否为网游，网游和单机的区别：是否含有自己的游戏服务器来处理订单，游戏服能下发游戏道具。
     */
    onlineGame: true,
    /**
     * 游戏变现类型，1：纯广告，2：纯内购，3：广告+内购。
     */
    gameType: 3,
    /**
     * 游戏id，手动填写
     */
    gameId: 6651,
    /**
     * 安卓默认渠道号，手动填写
     */
    channelId: 66512052,
    /**
     * IOS系统渠道号，手动填写
     */
    iosChannelId: 70172043,
    /**
     * 游戏版本号，手动填写
     */
    gameVersion: "3.4.26",
    /**
     * marsdk的用户id，运行时赋值
     */
    userId: null,
    /**
     * marsdk的用户token，运行时赋值
     */
    token: null,

    /**
     * 登录参数，运行时赋值
     */
    code: null
}
