import GameDef from "../Config/GameDef";
import PlatformConfig from "../Config/PlatformConfig";
import { BaseSDK } from "./BaseSDK";
import { BrowserTestSDK } from "./BrowserTestSDK";
import IOSSDK from "./IOSSDK";
import { IntellligentSDK } from "./IntellligentSDK";
import MarSDK, { AndroidSdkShared } from "./MarSDK";
import MeituanMiniGameSDK from "./MeituanMiniGameSDK";
import QijieIOSSDK from "./QijieIOSSDK";
import QijieSDK from "./QijieSDK";
import SNKWechatSDK from "./SNKWechatSDK";
import SnkSDK from "./SnkSDK";
import { TestServerSDK } from "./TestServerSDK";
import SdkShared from "./shared/SdkShared";

declare global {
  /** sdk */
  const GSDK: BaseSDK;
}
window["GSDK"] = (() => {
  // 判定当前环境应该初始化什么sdk
  if (CC_PREVIEW) {
    // 浏览器测试
    return new BrowserTestSDK();
  } else if (GameDef.SystemInclude.isIntelligent) {
    // 达人
    return new IntellligentSDK();
  } else if (PlatformConfig.miniGameType === "meituan") {
    return new MeituanMiniGameSDK();
  } else if (cc.sys.platform == cc.sys.WECHAT_GAME) {
    return new SNKWechatSDK();
  } else if (cc.sys.isNative) {
    if (cc.sys.os == cc.sys.OS_ANDROID) {
      // 安卓
      try {
        try {
          const marSdkName = AndroidSdkShared.getSdkName();
          console.log("GSDK Init, sdkname " + marSdkName);
          if (marSdkName === "mars") {
            return new MarSDK();
          } else if (marSdkName === "qijie") {
            return new QijieSDK();
          }
        } catch (e) {

        }
        const sdkName = SdkShared.getSdkName();
        console.log("android sdk name", sdkName);
        if (sdkName === "snk") {
          return new SnkSDK();
        }
        else if (PlatformConfig.serverCode === "test") {
          // 测试服
          return new TestServerSDK();
        }
        else {
          return null;
        }
      } catch (e) {
        console.log("init gsdk error")
        console.log(e.name + ": " + e.message);
        console.log(e.stack);
        return null;
      }
    } else if (cc.sys.os == cc.sys.OS_IOS) {
      // ios
      return new QijieIOSSDK();
    }
  } else {
    // todo 微信小游戏，字节小游戏，美团小游戏等
    return null;
  }
})();
