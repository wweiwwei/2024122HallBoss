import AdCenter from "./ad/AdCenter";


/**
 * 接口调用类(详细的可在网站文档观看使用指南)
 * https://xplaymobile.feishu.cn/docs/doccnLwcql9FBUrPWAcSTG0MSne#FIoKR9
 */
export default class ASCAd {
    private static instance: ASCAd;

    /**
     * 已经初始化广告？防止多次初始化操作
     */
    hasInit = false;

    /**
     * ASCAd 单例
     */
    public static getInstance(): ASCAd {
        if (!ASCAd.instance) {
            ASCAd.instance = new ASCAd();
        }
        return ASCAd.instance;
    }


    /**
     * (必接)
     * 初始化广告
     */
    initAd() {
        console.log("MARSDK", "initAd");
        if (!this.hasInit) AdCenter.getInstance().initAd();
    }


    /**
     * 获取渠道ID
     * 安卓可区分渠道
     * 参考文档：
     * https://xplaymobile.feishu.cn/docs/doccnLwcql9FBUrPWAcSTG0MSne#3PsCIx
     */
    getChannelId() {
        let flag = AdCenter.getInstance().getChannelId();
        console.log("MARSDK", "getChannelId:" + flag)
        return flag;
    }
    
    /**
     * 登录
     */
    login(callback) {
        console.log("MARSDK", "login");
        AdCenter.getInstance().login(callback);
    }


    /**
     * 展示横幅
     */
    showBanner() {
        console.log("MARSDK", "showBanner");
        AdCenter.getInstance().showBanner();
    }
    /**
     * 隐藏横幅
     */
    hideBanner() {
        console.log("MARSDK", "hideBanner");
        AdCenter.getInstance().hideBanner();
    }


    /**
     * 获取插屏是否可以展示标志
     */
    getIntersFlag() {
        let flag = AdCenter.getInstance().getIntersFlag();
        console.log("MARSDK", "getIntersFlag:" + flag)
        return flag;
    }
    /**
     * 展示插屏
     */
    showInters() {
        console.log("MARSDK", "showInters");
        AdCenter.getInstance().showInters();
    }


    /**
     * 获取视频是否可以展示标志
     * 为false时需要提示 暂无视频广告
     */
    getVideoFlag() {
        let flag = AdCenter.getInstance().getVideoFlag();
        console.log("MARSDK", "getVideoFlag:" + flag)
        return flag;
    }
    /**
     * 展示视频
     * @param callback 视频播放回调
     * @param reason 安卓不用
     */
    showVideo(callback, reason?) {
        console.log("MARSDK", "showVideo");
        AdCenter.getInstance().showVideo(callback, reason);
    }


    /**
     * 获取原生大图是否可以展示标志
     */
    getNativeImageFlag() {
        let flag = AdCenter.getInstance().getNativeImageFlag();
        console.log("MARSDK", "getNativeImageFlag:" + flag)
        return flag;
    }
    /**
     * 展示原生大图
     * Android渠道其参数可任意
     */
    showNativeImage(width, height, x, y) {
        console.log("MARSDK", "showNativeImage");
        AdCenter.getInstance().showNativeImage(width, height, x, y);
    }
    /**
     * 隐藏原生大图
     */
    hideNativeImage() {
        console.log("MARSDK", "hideNativeImage");
        AdCenter.getInstance().hideNativeImage();
    }
    /**
     * 上报原生广告点击
     * Android渠道其参数可任意
     * @param adId 获取的原生广告的adId
     */
    reportNativeAdClick(adId) {
        console.log("MARSDK", "reportNativeAdClick");
        AdCenter.getInstance().reportNativeAdClick(adId);
    }



    /**
     * 是否加载到插屏视频广告
     */
    getVideoIntersFlag() {
        let flag = AdCenter.getInstance().getVideoIntersFlag();
        console.log("MARSDK", "getVideoIntersFlag:" + flag);
        return flag;
    }
    /**
     * 展示插屏视频广告
     */
    showVideoInters(callback) {
        console.log("MARSDK", "showVideoInters");
        AdCenter.getInstance().showVideoInters(callback);
    }



    /**
     * 能否展示oppo超休闲（首页更多游戏按钮）
     */
    getOPPOShowMoreGameFlag() {
        let flag = AdCenter.getInstance().getOPPOShowMoreGameFlag();
        console.log("MARSDK", "getOPPOShowMoreGameFlag:" + flag);
        return flag;
    }
    /**
     * oppo超休闲（首页更多游戏）
     */
    showOPPOMoreGame() {
        console.log("MARSDK", "showOPPOMoreGame");
        AdCenter.getInstance().showOPPOMoreGame();
    }

    /**
     * Android
     * oppo打开隐私协议
     */
    openProtocol() {
        console.log("MARSDK", "openProtocol");
        AdCenter.getInstance().openProtocol();
    }



    /**
     * 手机震动
     * @param type short-短震动 long-长震动
     */
    phoneVibrate(type) {
        console.log("MARSDK", "phoneVibrate", type);
        AdCenter.getInstance().phoneVibrate(type);
    }



    /**
     * 退出游戏
     */
    exitTheGame() {
        console.log("MARSDK", "exitTheGame");
        AdCenter.getInstance().exitTheGame();
    }


    /**
     * 自定义事件上报
     * @param params 友盟后台自定义事件ID
     * @param data 友盟后台自定义事件参数
     */
    reportAnalytics(params, data) {
        console.log("MARSDK", "reportAnalytics");
        AdCenter.getInstance().reportAnalytics(params, data);
    }


    /**
     * 购买道具
     * @param money 金额
     * @param propId 道具ID
     * @function callback(paySucc,orderId)
     * paySucc - true或者false,是否支付成功
     * orderId - 订单id
     */
    buyProps(money, propId, propName, callback) {
        console.log("MARSDK", "buyProps");
        AdCenter.getInstance().buyProps(money, propId, propName, callback);
    }
    /**
     * 通知服务端订单完成
     * 道具下发成功后调用,和上面的方法配合使用
     * @param orderId 订单id
     */
    payComplete(orderId) {
        console.log("MARSDK", "payComplete");
        AdCenter.getInstance().payComplete(orderId);
    }


}