import SDKManager from "../DataManager/SDKManager";
import WindowHelper from "../Helper/WindowHelper";
import { BaseSDK, CurrencyCode } from "./BaseSDK";

export class IntellligentSDK extends BaseSDK {
  onEvent(event: string, params: any): void {

  }
  async charge(sku: string): Promise<void> {
    return;
  }
  currencyCode: CurrencyCode = "CNY";
  async showVideo(videoType: string): Promise<void> { }

  isBrowserTest: boolean = true;
  _packageName = "com.handsomegames.helloboss4";
  async sdkLogin() {
    // 达人
    if (true) {
      return new Promise<void>((resolve, reject) => {
        WindowHelper.s_instance.openWnd("TestServerLoginWindow", () => {
          // 成功回调
          resolve();
        });
      });
    } else {
      console.log("test", cc.sys.localStorage.getItem("IntelligentID"));
      if (cc.sys.localStorage.getItem("IntelligentID") != null) {
        SDKManager.s_instance.qkChannel = "BrowserTest";
        SDKManager.s_instance.qkUid =
          cc.sys.localStorage.getItem("IntelligentID");
        SDKManager.s_instance.qkuserName = "Intelligent";
      } else {
        SDKManager.s_instance.qkChannel = "BrowserTest";
        SDKManager.s_instance.qkUid = Date.now().toString();
        SDKManager.s_instance.qkuserName = "Intelligent";
        cc.sys.localStorage.setItem(
          "IntelligentID",
          SDKManager.s_instance.qkUid
        );
      }
    }
  }
  getPackageName(): string {
    return this._packageName;
  }
}
