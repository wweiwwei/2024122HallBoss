let videoCallback = null;
let videoIntersCallBack = null;
let payCallback = null;
let loginCallback = null;

/**
 * 安卓广告类
 */
export default class AndroidAd {

    getChannelId() {
        console.log("MARSDK", "AndroidSDK", "getChannelId");
        return jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "reqeustChannelValue", "()Ljava/lang/String;");
    }

    login(callback) {
        loginCallback = callback;
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "login", "()V");
        console.log("MARSDK", "AndroidSDK", "login");
    }

    showBanner() {
        console.log("MARSDK", "AndroidSDK", "showBanner");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", `{"calling_method_name":"showBanner","calling_method_params":0}`);
    }

    hideBanner() {
        console.log("MARSDK", "AndroidSDK", "hideBanner");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", `{"calling_method_name":"hideBanner",'calling_method_params':0}`);
    }

    getIntersFlag() {
        console.log("MARSDK", "AndroidSDK", "getIntersFlag");
        return jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "SendMessageGetAdFlag", "(Ljava/lang/String;)Z", "getIntersFlag");
    }

    showInters() {
        console.log("MARSDK", "AndroidSDK", "showInters");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", `{'calling_method_name':'showInters','calling_method_params':0}`);
    }

    getVideoFlag() {
        console.log("MARSDK", "AndroidSDK", "getVideoFlag");
        return jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "SendMessageGetAdFlag", "(Ljava/lang/String;)Z", "getVideoFlag");
    }

    showVideo(callback, reason?) {
        console.log("MARSDK", "AndroidSDK", "showVideo");
        videoCallback = callback;
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", `{"calling_method_name":"showVideo","calling_method_params":0}`);
    }


    getNativeImageFlag() {
        console.log("MARSDK", "AndroidSDK", "getNativeImageFlag");
        return jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "getBigNativeFlag", "()Z");
    }

    showNativeImage(width, height, x, y) {
        console.log("MARSDK", "AndroidSDK", "showNativeImage");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "showSettlePasterBanner", "()V");
    }

    hideNativeImage() {
        console.log("MARSDK", "AndroidSDK", "hideNativeImage");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "hideSettlePasterBanner", "()V");
    }

    reportNativeAdClick(adId) {
        console.log("MARSDK", "AndroidSDK", "reportNativeAdClick");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "onClickNativaAd", "()V");
    }

    phoneVibrate(type) {
        console.log("MARSDK", "AndroidSDK", "phoneVibrate");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", `{"calling_method_name":"shakePhone","calling_method_params":${type}}`);
    }

    getVideoIntersFlag() {
        console.log("MARSDK", "AndroidSDK", "getVideoIntersFlag");
        return jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "SendMessageGetAdFlag", "(Ljava/lang/String;)Z", "getVideoIntersFlag");
    }

    showVideoInters(callback) {
        console.log("MARSDK", "AndroidSDK", "showVideoInters");
        videoIntersCallBack = callback;
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", `{"calling_method_name":"showVideoInters","calling_method_params":0}`);
    }

    exitTheGame() {
        console.log("MARSDK", "AndroidSDK", "exitTheGame");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "exitTheGame", "()V");
    }

    reportAnalytics(params, data) {
        console.log("MARSDK", "AndroidSDK", "reportAnalytics");
        let reportData = JSON.stringify({ calling_method_name: "reportAnalytics", calling_method_params: { "eventName": params, "data": data } });
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", reportData);
    }

    getOPPOShowMoreGameFlag() {
        console.log("MARSDK", "AndroidSDK", "getOPPOShowMoreGameFlag");
        return jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "SendMessageGetAdFlag", "(Ljava/lang/String;)Z", "getShowMoreGameFlag");
    }

    showOPPOMoreGame() {
        console.log("MARSDK", "AndroidSDK", "showOPPOMoreGame");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "ReceiveCppMessage", "(Ljava/lang/String;)V", `{"calling_method_name":"showOPPOMoreGame","calling_method_params":0}`);
    }

    openProtocol() {
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "openProtocol", "()V");
    }

    buyProps(money, propId, propName, callback) {
        console.log("MARSDK", "AndroidSDK", "buyProps");
        payCallback = callback;
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "pay", "(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V", `${money}`, `${propId}`, `${propName}`);
    }

    payComplete(orderId) {
        console.log("MARSDK", "AndroidSDK", "payComplete");
        jsb.reflection.callStaticMethod("com/asc/sdk/ndk/AndroidNDKHelper", "completePay", "(Ljava/lang/String;)V", `${orderId}`);
    }
}


//视频回调
{
    (<any>window).AndroidVideoCallback = function (result: string) {
        console.log("MARSDK", "视频是否播放完成?", result == "1");
        videoCallback && videoCallback(result == "1");
    }
}

//视频插屏回调
{
    (<any>window).AndroidVideoIntersCallBack = function () {
        //do something 视频播放完成所做的操作 恢复游戏
        console.log("MARSDK", "videoInsertCallBack")
        videoIntersCallBack && videoIntersCallBack();
    }
}

//订单支付回调
{
    (<any>window).AndroidPayCallback = function (paySucc: string, orderId: string, propId: string) {
        console.log("MARSDK", "orderId:", orderId, "propId:", propId, "该订单是否支付成功?", paySucc == "1");
        payCallback && payCallback(paySucc == "1", orderId, propId);
    }
}

//登录回调
{
    (<any>window).AndroidLoginCallback = function (loginSucc: string, userId: string, token: string, extension: string) {
        console.log("MARSDK", "userId:", userId, "token:", token, "extension:", extension, "登录是否成功?", loginSucc == "1");
        console.log("MARSDK", loginCallback);
        let marsdkUid = {
            loginSucc: loginSucc,
            userId: userId,
            token: token,
            extension: extension,
        }
        cc.sys.localStorage.setItem("marsdkUid", JSON.stringify(marsdkUid));
        loginCallback && loginCallback(loginSucc == "1", userId, token, extension);
    }
}
