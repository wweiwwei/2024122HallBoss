
export default class PlatformConfig {

    static NativePackageCfg = {
        isNewPackage: false,
    }
    static MinigameCfg = {
    }

    //版本相关
    static remoteVersion: string = PlatformConfig.NativePackageCfg.isNewPackage ? "1.0.65" : "test1.0.166";
    static serverCode = "domestic";
    static miniVersion: string = "1.0.20";
    static minichannel: "YiMei" | "YouYi" | "WanXin" | "Snk" | "" = "" // 渠道：如果是易美的微信则传 YiMei 如果是游逸微信 则传 YouYi 均为拼音
    static miniGameType: "wechat" | "bytedance" | "meituan" | "" = "";
}