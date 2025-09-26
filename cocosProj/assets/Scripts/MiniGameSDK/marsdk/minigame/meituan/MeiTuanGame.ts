import { GameInterface } from "../../GameInterface";
import { MARMiniGameSDK } from "../MARMiniGameSDK";
import { sdkConfig } from "../SdkConfig";

export class MeiTuanGame implements GameInterface {

  private payBack;

  login(callBack?: Function): void {
    // @ts-ignore
    mt.login({
      success: (res) => {
        if (res.code) {
          console.log("minigameSDK", "美团登录成功：" + JSON.stringify(res));
          sdkConfig.code = res.code
          let extension = JSON.stringify({ code: res.code })
          MARMiniGameSDK.getInstance().login(extension, callBack)
        } else {
          console.log("minigameSDK", "美团登录失败1," + JSON.stringify(res));
          callBack(false)
        }
      },
      fail: (res) => {
        console.log("minigameSDK", "美团登录失败2,", JSON.stringify(res));
        callBack(false)
      }
    })
  }

  setLogoutListener(callBack: Function): void {
    
  }

  pay(params: string): void {
    let param = JSON.parse(params)
    let extension = JSON.parse(param.extension)
    console.log("MeiTuan Pay mgcId:", extension.channelUserId)
    console.log("MeiTuan Pay appId:", extension.appId)
    console.log("MeiTuan Pay accessToken:", extension.accessToken)
    console.log("MeiTuan Pay productId:", extension.productId)
    console.log("MeiTuan Pay bizOrderNo:", extension.orderId)
    let pay = {
      mgcId: extension.channelUserId, 
      appId: extension.appId, 
      accessToken: extension.accessToken, 
      productId: param.productId, 
      bizOrderNo: param.orderId, 
      needRefresh: 1, fail: (res) => {
        console.log("mt pay fail:", res)
      }, complete: () => {
        console.log("mt pay complete")
        MARMiniGameSDK.getInstance().onPayResult(param.orderId)
      }
    }
    // @ts-ignore
    mt.requestMidasPayment(pay)
  }

  setPayListener(callBack: Function): void {
    this.payBack = callBack
    MARMiniGameSDK.getInstance().setpayBack(callBack)
  }

  setPropDeliveredComplete(orderID: string): void {
    MARMiniGameSDK.getInstance().orderComplete(orderID)
  }

  submitExtraData(info: string): void {
    MARMiniGameSDK.getInstance().checkOrder()
  }

  exchangeGift(code: string, callBack: Function): void {
    throw new Error("Method not implemented.");
  }

  exitGame(useGameStyle: boolean, callBack?: Function): void {
    throw new Error("Method not implemented.");
  }

  customEvent(name: string, event?: string): void {
    throw new Error("Method not implemented.");
  }

  shock(milliseconds: number): void {
    throw new Error("Method not implemented.");
  }

  showBanner(position: number): void {
    throw new Error("Method not implemented.");
  }

  hideBanner(): void {
    throw new Error("Method not implemented.");
  }

  showSplash(): void {
    throw new Error("Method not implemented.");
  }

  showInters(): void {
    throw new Error("Method not implemented.");
  }

  showBigNative(): void {
    throw new Error("Method not implemented.");
  }

  hideBigNative(): void {
    throw new Error("Method not implemented.");
  }

  showVideo(callBack: Function): boolean {
    throw new Error("Method not implemented.");
  }

  extensionSupport(methodName: string, callBack: Function, ...params: any) {
    throw new Error("Method not implemented.");
  }

}
