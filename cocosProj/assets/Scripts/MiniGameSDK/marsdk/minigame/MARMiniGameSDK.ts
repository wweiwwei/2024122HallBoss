import { GameInterface } from './../GameInterface';
import { StorageUtil } from './StorageUtil';
import { MiniGame } from "./MiniGame"
import { md5 } from "./Md5"
import { sdkConfig } from "./SdkConfig"
import { trackConfig } from "./TrackConfig"
import HttpRequest from "./HttpRequest"
import { AdConfig } from './MimiGameAdConfig';

const trackDomain = "https://cloud.ascmob.cn"
const trackLinkApi = "/track/link/"
const trackActivateMultiApi = "/track/mobile/activateMulti"


const domain = "https://cloud.martianyun.com"
const loginApi = "/api/martian-marsdk-server/mobile/login/getMiniToken"
const payApi = "/api/martian-marsdk-server/mobile/pay/getOrderId"
const refToeknApi = "/api/martian-marsdk-server/mobile/login/loginMarToken"
const payComplete = "/api/martian-marsdk-server/mobile/pay/propComplete"
const payQuery = "/api/martian-marsdk-server/mobile/pay/payQuery"
const checkOrder = "/api/martian-marsdk-server/mobile/pay/automaticResendOrder"
const adConfig = "/api/martian-marsdk-advert/mobile/advert/downAdConfigure"
const exGift = "/api/martian-marsdk-server/mobile/giftbag/exchangeGiftbag"
const wxPay = "/api/martian-marsdk-server/pay/callback/weixinminigame"
const reportUser = "/api/martian-marsdk-server/mobile/reportUserAscribeTrack"
const orderInfo = "ORDER"

export class MARMiniGameSDK {

  private static instance: MARMiniGameSDK = null;
  private payBack
  private startCheck: boolean = false

  private MARMiniGameSDK() { }

  public static getInstance(): MARMiniGameSDK {
    if (!MARMiniGameSDK.instance) {
      MARMiniGameSDK.instance = new MARMiniGameSDK()
    }
    return MARMiniGameSDK.instance;
  }

  login(extension: string, callBack?: Function): void {
    if (!sdkConfig.channelId) {
      console.log("sdkConfig is null , can not do login")
      if (!callBack) {
        return
      }
      callBack(false)
      return
    }
    let data = { channelId: sdkConfig.channelId, extension: extension }
    HttpRequest.getInstance().requestPostx3w(domain + loginApi, data, (suc, response) => {
      if (!callBack) {
        return
      }
      if (suc && response) {
        sdkConfig.userId = response.userId
        sdkConfig.token = response.token
        trackConfig.trackOpenId = response.extension
        callBack(suc, response.userId, response.token)
        if (!sdkConfig.onlineGame && (sdkConfig.gameType == 2 || sdkConfig.gameType == 3)) {//单机游戏登录成功后检查掉单情况
          this.checkFailOrder()
        }
        //归因开关打开
        if (trackConfig.trackSwitch) {
          let trackParams = trackConfig.trackParams
          console.log("trackParams:" + JSON.stringify(trackParams))
          if (trackParams && Object.keys(trackParams).length > 0) { //监控链接
            trackParams.openId = trackConfig.trackOpenId;
            this.ascribeTrackLink(trackParams, () => {
              //激活
              this.ascribeTrackActive();
            });
          } else {
            //激活
            this.ascribeTrackActive();
          }
        }
      } else {
        callBack(false)
      }
    })
  }

  /**
   * @returns 上报归因用户
   */
  reportUserAscribeTrack(): void {
    if (!sdkConfig.channelId || !trackConfig.trackAppKey) {
      console.log("sdkConfig is null , can not do login report")
      return
    }
    let params = { channelId: sdkConfig.channelId, deviceSource: trackConfig.deviceSource, trackChannelId: trackConfig.trackChannelId, trackDeviceId: trackConfig.trackDeviceId, userId: sdkConfig.userId }
    HttpRequest.getInstance().requestPostx3w(domain + reportUser, params, (suc, response) => {
      if (suc) {
        console.log("report user suc")
      } else {
        console.log("report user fail")
      }
    }, sdkConfig.token)
  }

  setpayBack(callBack: Function) {
    console.log("set pay call back")
    this.payBack = callBack
  }

  pay(params: string, callBack: Function): void {
    if (!callBack) {
      this.payBack(false)
      console.log("create order listener is null")
      return
    }
    this.authToken(params, callBack)
  }

  private authToken(params: string, callBack: Function) {
    let data = { userId: sdkConfig.userId, marsdkToken: sdkConfig.token }
    HttpRequest.getInstance().requestPostx3w(domain + refToeknApi, data, (suc) => {
      console.log("refresh token result:", suc)
      if (suc) {
        this.createOrder(params, callBack)
      } else {
        callBack(false)
      }
    })
  }

  private createOrder(params: string, callBack: Function) {
    let ObjParams = JSON.parse(params)
    ObjParams['orderMoney'] = ObjParams.price * 100
    ObjParams['userId'] = sdkConfig.userId
    ObjParams['channelId'] = sdkConfig.channelId
    ObjParams['gameVersion'] = sdkConfig.gameVersion
    ObjParams['gameId'] = sdkConfig.gameId
    ObjParams['sdkVersionCode'] = 0
    HttpRequest.getInstance().requestPostx3w(domain + payApi, ObjParams, (suc, response) => {
      if (suc && response) {
        console.log("create order suc:", response.marOrderId)
        callBack(suc, response.productId, response.marOrderId, response.extension)
        if (sdkConfig.onlineGame) {//网游不需要本地存订单，游戏服自行处理
          return
        }
         this.saveOrder(response.marOrderId, response.productId)
     
      } else {
        callBack(false)
      }
    }, sdkConfig.token)
  }

  private saveOrder(orderId, productId) {
    let info: { productId: string, orderId: string }[] = StorageUtil.get(orderInfo)
    console.log("save order before:", JSON.stringify(info))
    if (!info) {
      console.log("local order arr is null")
      let order = { productId: productId, orderId: orderId }
      let arr: { productId: string, orderId: string }[] = []
      arr.push(order)
      StorageUtil.put(orderInfo, arr)
      console.log("save order:", JSON.stringify(arr));
      return
    }
    let count = 0
    if (info.length > 0) {
      info.map(item => {
        count += 1
        console.log("order count:", count)
        let id = item.orderId
        if (id == orderId) {
          console.log("order id is exists:", id)
          return
        }
      })
    }
    let order = { productId: productId, orderId: orderId }
    info.push(order)
    StorageUtil.put(orderInfo, info)
    console.log("save order:", JSON.stringify(info));
  }

  private getOrderProductId(orderId: string): string {
    if (!orderId) {
      console.log("get product id fail,order id is null");
      return ""
    }
    let info: { productId: string, orderId: string }[] = StorageUtil.get(orderInfo)
    console.log("get product id", JSON.stringify(info))
    console.log("get product size", info.length)
    let productId: string = ""
    if (info.length > 0) {
      info.map(item => {
        let id: string = item.orderId
        console.log("get product id:", id)
        if (id === orderId) {
          console.log("order id is equal")
          productId = item.productId
        }
      })
    }
    console.log("find product id:", productId);
    return productId
  }

  public removeOrder(orderId) {
    let info: { productId: string, orderId: string }[] = StorageUtil.get(orderInfo)
    if (!info) {
      console.log("local info is null-")
      return
    }
    if (!info.length) {
      console.log("local data is null--")
      return
    }
    let index = -1;
    info.map(item => {
      let id = item.orderId
      index += 1
      if (id == orderId) {
        info.splice(index, 1)
      }
    })
    StorageUtil.put(orderInfo, info)
    console.log("remove order result:", JSON.stringify(info))
  }

  public onPayResult(orderId) {
    if (sdkConfig.onlineGame) {
      this.payBack(true, null, orderId)
      console.log("online game,please check the server payment result")
      return
    }
    let productId = this.getOrderProductId(orderId)
    this.query(orderId, (suc, orderState, pollOrderNum, pollOrderNumLimited) => {
      if (suc && orderState >= 2) {
        this.payBack(true, productId, orderId)
      } else {
        this.payBack(false, productId, orderId)
      }
    })
  }

  public orderComplete(orderId) {
    if (!orderId) {
      console.log("reoert order finish fail");
      return
    }
    if (sdkConfig.onlineGame) {
      console.log("online game don't report")
      return
    }
    this.removeOrder(orderId)
    this.reportOrder(orderId)
  }

  private reportOrder(orderId) {
    let data = { userId: sdkConfig.userId, channelId: sdkConfig.channelId, orderId: orderId }
    HttpRequest.getInstance().requestPostx3w(domain + payComplete, data, (suc, response) => {
      if (suc) {
        console.log("report order suc,finish");
      } else {
        console.log("reoert order fail");
      }
    }, sdkConfig.token)
  }

  public checkOrder() {
    //网游不需要检查订单
    if (sdkConfig.onlineGame) {
      return
    }
    if (this.startCheck) {
      console.log("can't start check again")
      return
    }
    console.log("start check local order")
    let time = setInterval(() => {
      console.log("check lcoal order again")
      this.queryLocal()
    }, 1000 * 30)
    this.queryLocal()
    this.startCheck = true
  }

  private checkFailOrder() {
    let data = { gameId: sdkConfig.gameId, gameVersion: sdkConfig.gameVersion, userId: sdkConfig.userId }
    HttpRequest.getInstance().requestPostx3w(domain + checkOrder, data, (suc, response) => {
      if (suc && response) {
        if (response.length) {
          response.map(item => {
            if (item.id) {
              this.saveOrder(item.id, item.productId)
            }
          })
        } else {
          console.log("no fail order");
        }
      } else {
        console.log("check order fail");
      }
    }, sdkConfig.token)
  }

  private queryLocal() {
    let info: { productId: string, orderId: string }[] = StorageUtil.get(orderInfo)
    if (!info) {
      console.log("no fail order")
      return
    }
    console.log("local order:", JSON.stringify(info))
    console.log("local order size:", info.length)
    if (info.length > 0) {
      info.map(item => {
        if (item) {
          this.onPayResult(item.orderId)
        }
      })
    }
  }

  private query(orderID: string, callBack: Function) {
    let params = { userId: sdkConfig.userId, channelId: sdkConfig.channelId, orderId: orderID }
    HttpRequest.getInstance().requestPostx3w(domain + payQuery, params, (suc, response) => {
      if (suc && response) {
        if (response.pollOrderNum >= response.pollOrderNumLimited) {//轮询次数超过限制次数，删除订单
          this.removeOrder(orderID)
        }
        callBack(true, response.orderState, response.pollOrderNum, response.pollOrderNumLimited)
      } else if (!suc && response.status == 400) {//订单不存在,删除订单
        this.removeOrder(orderID)
        callBack(false, response)
      } else {
        callBack(false, response)
      }
    }, sdkConfig.token)
  }

  public wxPayBack(orderId, offerId, callBack: Function) {
    let params = { outTradeNo: orderId, offerId: offerId }
    HttpRequest.getInstance().requestPostx3w(domain + wxPay, params, (suc, response) => {
      if (suc) {
        callBack(suc, response)
      } else {
        callBack(false)
      }
    })
  }

  public exchangeGift(code: string, callBack: Function) {
    if (!callBack) {
      console.log("exchange gift call back is null")
      return
    }
    if (!code) {
      console.log("code is null")
      callBack(0, null)
      return
    }
    if (!sdkConfig.userId) {
      console.log("user id is null")
      callBack(0, null)
      return
    }
    let params = { gameId: sdkConfig.gameId, redeemCode: code, userId: sdkConfig.userId }
    HttpRequest.getInstance().requestPostx3w(domain + exGift, params, (suc, res) => {
      if (suc) {
        callBack(res.propNumber, res.propType)
      } else {
        callBack(0, null)
      }
    })
  }

  public getAdConfig(callBack: Function) {
    let params = { userId: sdkConfig.userId, channelId: sdkConfig.channelId, gameVersion: sdkConfig.gameVersion }
    HttpRequest.getInstance().requestGetx3w(domain + this.getAdConfig, params, callBack, sdkConfig.token)
  }

  public showBanner(position, impl: GameInterface) {
    if (!AdConfig.bannerSwitch) {
      console.log("banner switch is close")
      return
    }
    if (AdConfig.bannerRefreshRate > 0) {
      setInterval(() => {
        this.hideBanner(impl)
        if (impl) {
          console.log("show banner---refrensh")
          impl.showBanner(position)
        }
      }, AdConfig.bannerRefreshRate * 1000)
    }
    if (impl) {
      console.log("show banner---")
      impl.showBanner(position)
    }
  }

  public hideBanner(impl: GameInterface) {
    if (impl) {
      console.log("hide banner---")
      impl.hideBanner()
    }
  }

  private showIntersCallCount: number = 0
  private showIntersShowCount: number = 0
  private showIntersLastTime: number = 0

  public showInters(impl: GameInterface) {
    if (!AdConfig.intersSwitch) {
      console.log("inters switch is close")
      return
    }
    this.showIntersCallCount += 1
    if (this.showIntersCallCount < AdConfig.intersStartNum) {
      console.log("inters start num limit")
      return
    }
    if (AdConfig.intersIntervalNum > 0) {
      if (AdConfig.intersIntervalNum == 1 && (this.showIntersShowCount % 2 == 1)) {
        console.log("inters interval num limit1")
        return
      }
      if (this.showIntersShowCount % AdConfig.intersIntervalNum > 0) {
        console.log("inters interval num limit2")
        return
      }
    }
    let date = new Date()
    let now = date.getTime()
    console.log("show inters time:", now)
    let intersIntervalTime: number
    if (AdConfig.intersIntervalTime > 0) {
      intersIntervalTime = AdConfig.intersIntervalTime * 1000
      if (now - this.showIntersLastTime < intersIntervalTime) {
        console.log("inters inteval time limit")
        return
      }
    }
    if (impl) {
      console.log("show inters---")
      this.showIntersShowCount += 1
      this.showIntersLastTime = date.getTime()
      impl.showInters()
    }
  }

  public showBigNative(impl: GameInterface) {
    if (impl) {
      console.log("show bigNative---")
      impl.showBigNative()
    }
  }

  public hideBigNative(impl: GameInterface) {
    if (impl) {
      console.log("hide bigNative---")
      impl.hideBigNative()
    }
  }

  private videoCallCount: number = 0
  private videoShowCount: number = 0
  private videoLastShowTime: number = 0

  public showVideo(impl: GameInterface, callBack: Function): boolean {
    if (!AdConfig.videoSwitch) {
      console.log("video switch is close")
      return false
    }
    if (AdConfig.videoEnableSwitch) {
      this.videoCallCount += 1
      if (AdConfig.videosSartNum > 0 && AdConfig.videosSartNum > this.videoCallCount) {
        console.log("video start num limit")
        return false
      }
      if (AdConfig.videoLimitNum > 0 && AdConfig.videoLimitNum < this.videoShowCount) {
        console.log("video num limit")
        return false
      }
      let date = new Date()
      let now = date.getTime()
      console.log("show inters time:", now)
      let videoIntervalTime: number
      if (AdConfig.videoIntervalTime > 0) {
        videoIntervalTime = AdConfig.videoIntervalTime * 1000
        if (now - this.videoLastShowTime < videoIntervalTime) {
          console.log("video interval time limit")
          return false
        }
      }
      this.videoLastShowTime = date.getTime()
    }
    if (impl) {
      console.log("show video---")
      this.videoShowCount += 1
      return impl.showVideo(callBack)
    }
    return false
  }

  /**
  * 归因监控链接
  * @param linkParams 
  */
  ascribeTrackLink(linkParams, callBack: Function) {
    console.log("start link:", JSON.stringify(linkParams))
    HttpRequest.getInstance().requestPostx3w(trackDomain + trackLinkApi + trackConfig.trackChannelId, linkParams, (suc, response) => {
      console.log("ascribeTrackLink suc:" + suc);
      callBack && callBack()
    })
  }
  /**
   * 归因激活
   * @returns 
   */
  ascribeTrackActive(): void {
    console.log("ascribeTrackActive")
    if (!trackConfig.trackChannelId || !trackConfig.trackAppKey) {
      console.log("sdkConfig is null , can not do ascribeTrackActive")
      return
    }
    let trackChannelId = trackConfig.trackChannelId;
    let gameAppId = trackChannelId.slice(0, 4);
    let osType = 3;//代表小游戏
    var sign = md5(trackChannelId + osType + trackConfig.trackAppKey)
    let data = { channelIds: trackChannelId, gameAppId: gameAppId, openId: trackConfig.trackOpenId, osType: osType, sign: sign }
    console.log("ascribeTrackActive params:" + JSON.stringify(data));
    HttpRequest.getInstance().requestPostx3w(trackDomain + trackActivateMultiApi, data, (suc, response) => {
      console.log("ascribeTrackActive suc:" + JSON.stringify(response))
      trackConfig.deviceSource = response.deviceSource
      trackConfig.trackDeviceId = response.trackDeviceId
      trackConfig.trackToken = response.trackToken
      //上报
      this.reportUserAscribeTrack();
    })
  }



}
