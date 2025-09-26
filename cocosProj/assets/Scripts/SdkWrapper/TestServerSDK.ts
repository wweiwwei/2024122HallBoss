import NetworkManager from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import WindowHelper from "../Helper/WindowHelper";
import { BaseSDK, CurrencyCode } from "./BaseSDK";

export class TestServerSDK extends BaseSDK {
  onEvent(event: string, params: any): void {

  }
  charge(sku: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const tbl = PlayerManager.s_instance
        .getDiamondChargeTbl()
        .filter((tbl) => tbl.sku === sku)[0];
      WindowHelper.s_instance.openWnd("CommonConfirm", null, [
        LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text4, [
          tbl.Price.toString(),
        ]),
        () => {
          NetworkManager.request("testServer/charge", { itemId: tbl.id }).then(
            () => {
              resolve();
            }
          );
        },
      ]);
    });
  }
  currencyCode: CurrencyCode = "CNY";
  async showVideo(videoType: string): Promise<void> { }

  isBrowserTest: boolean = true;
  _packageName = "com.handsomegames.helloboss4";
  sdkLogin() {
    return new Promise<void>((resolve, reject) => {
      WindowHelper.s_instance.openWnd("TestServerLoginWindow", () => {
        // 成功回调
        resolve();
      });
    });
  }
  getPackageName(): string {
    return this._packageName;
  }
}
