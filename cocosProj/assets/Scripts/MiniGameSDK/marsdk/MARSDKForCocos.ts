import { sdkConfig } from './minigame/SdkConfig';
// import { AndroidGame } from "./nativegame/AndroidGame"
import { ExtraData } from "./ExtraData"
import { GameInterface } from "./GameInterface"
// import { IOSGame } from "./nativegame/IOSGame"
import { MiniGame } from "./minigame/MiniGame"
import { PayParams } from "./PayParams"
import { MARMiniGameSDK } from "./minigame/MARMiniGameSDK"

export default class MARSDKForCocos {

  private static instance: MARSDKForCocos = null
  private platform: GameInterface = null
  private suportPlatfrom = [cc.sys.ALIPAY_GAME, cc.sys.WECHAT_GAME, cc.sys.QQ_PLAY, cc.sys.HUAWEI_GAME, cc.sys.XIAOMI_GAME, cc.sys.OPPO_GAME, cc.sys.VIVO_GAME, cc.sys.BAIDU_GAME, cc.sys.BYTEDANCE_GAME]

  constructor() {
    this.createPlatform()
  }

  public static getInstance(): MARSDKForCocos {
    if (!MARSDKForCocos.instance) {
      MARSDKForCocos.instance = new MARSDKForCocos()
    }
    return MARSDKForCocos.instance
  }

  createPlatform(): void {
    let platform = cc.sys.platform
    console.log("current paltform:", platform)
    if (!platform) {
      console.log("can not check run platform, please try again later")
      return
    }
    if (platform == cc.sys.ANDROID) {
      // this.platform = new AndroidGame()
      console.log("run in android now")
    }
    if (platform == cc.sys.IPHONE) {
      // this.platform = new IOSGame()
      console.log("run in ios now")
    }
    if (this.isMiniGamePlatform(platform)) {
      this.platform = new MiniGame(platform)
      console.log("run in mini game now")
    }
  }

  isMiniGamePlatform(platform: number): boolean {
    return this.suportPlatfrom.includes(platform)
  }

  setCodeBackListener(callBack?: Function): void {
    cc.systemEvent.on(cc.SystemEvent.EventType.KEY_DOWN, (event) => {
      if (event.keyCode == cc.macro.KEY.back || event.keyCode == cc.macro.KEY.backspace) {
        console.log("on back press")
        if (callBack) {
          callBack()
        } else {
          this.exitGame(false)
        }
      }
    })
  }

  login(callBack: Function): void {
    if (!this.platform) {
      console.log("marsdk platform unknown")
      return
    }
    this.platform.login(callBack)
  }

  setPayListener(callBack: Function): void {
    this.platform.setPayListener(callBack)
  }

  setLogoutListener(callBack: Function): void {
    this.platform.setLogoutListener(callBack)
  }

  pay(params: PayParams): void {
    this.platform.pay(params.toJSonString())
  }

  setPropDeliveredComplete(orderId: string): void {
    this.platform.setPropDeliveredComplete(orderId)
  }

  submitExtraData(info: ExtraData): void {
    this.platform.submitExtraData(info.toJsonString())
  }

  exchangeGift(code: string, callBack: Function): void {
    this.platform.exchangeGift(code, callBack)
  }

  exitGame(useGameStyle: boolean, callBack?: Function): void {
    this.platform.exitGame(useGameStyle, callBack)
  }

  customEvent(name: string, event?: string): void {
    console.log("call java custom evnet:", event);
    this.platform.customEvent(name, event)
  }

  shock(milliseconds: number): void {
    this.platform.shock(milliseconds)
  }

  showBanner(position: number): void {
    this.platform.showBanner(position)
  }

  hideBanner(): void {
    this.platform.hideBanner()
  }

  showSplash(): void {
    this.platform.showSplash()
  }

  showInters(): void {
    this.platform.showInters()
  }

  showBigNative(): void {
    this.platform.showBigNative()
  }

  hideBigNative(): void {
    this.platform.hideBigNative()
  }

  showVideo(callback: Function): boolean {
    return this.platform.showVideo(callback)
  }

  extensionSupport(name: string, callBack: Function, ...params: any): any {
    console.log("call extensionSupport name:", name);
    return this.platform.extensionSupport(name, callBack, params)
  }


}

