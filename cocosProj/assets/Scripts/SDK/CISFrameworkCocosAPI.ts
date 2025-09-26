const { ccclass, property } = cc._decorator;
import { CISLog, APIDispatcher, APICallbackResolver, APIMessage, APIResult } from './CISFrameworkCocos';
import { http } from './CISWebRequest';

@ccclass
export default class CISFrameworkCocosAPI extends cc.Component {

    @property(cc.Button)
    button: cc.Button = null;

    afProtocol: string = "com.cis.appsflyer"
    iapTag: string = "TS IAP"
    start() { }

    update() {
        //send to native and get callback
        if (!CC_PREVIEW)
        {
            jsb.reflection.callStaticMethod("CISApp", "queryCallbacksWithClassName:MethodName:", "testClassName", "OnReceiveMsg");
        }
    }
}
export class CISAppConfig {
    private static _appid: string
    private static _appsig: string
    private static _enableDebug: boolean = false
    private static _isTestFlight: boolean = false
    public static Init(appId: string, appSig: string, enableDebug: boolean = false) {
        this._appid = appId
        this._appsig = appSig
        this._enableDebug = enableDebug
        if(enableDebug){
            CISNativeAPI.SetSDKDebugVal(enableDebug)
            CISNativeAPI.SetLogVerbVal(enableDebug)
        }
        //testflight
        this._isTestFlight = CISNativeAPI.IsTestFlight()
    }
    public static IsDebugMode(): boolean {
        return this._enableDebug
    }

    public static IsTestFlight(): boolean {
        return this._isTestFlight
    }

    public static GetAppId(): string {
        return this._appid
    }

    public static GetAppSig(): string {
        return this._appsig
    }
}

export class CISLoginManager {
    private static _account: string;
    private static _authorization: string;
    public static Signin(callback: (ret: APIResult) => void) {
        let keychainGuid: string = JSON.parse(CISKeyChain.GetKeyChainUser()).uuid
        var guid: string = (keychainGuid === "") ? Guid.newGuid() : keychainGuid
        let did: string = "ios-" + guid
        let body = {
            deviceId: did,
            trackingId: Guid.newGuid(),
            auth: {
                type: "device",
                id: did,
                token: "test",
                provider: null,
            },
        }
        //signin
        http.httpPost(
            "https://api.cisgames.cn/service/ac/api/signin",
            {
                "X-ACSDK-DEVICEID": did,
            },
            body,
            true,
            ret => {
                let signinRet = JSON.parse(ret)
                let sessionKey = signinRet.sessionKey
                this._authorization = sessionKey
                //accountme
                http.httpGet(
                    "https://api.cisgames.cn/service/ac/api/accounts/me",
                    {
                        "X-ACSDK-DEVICEID": did,
                        "X-API-SESSION": sessionKey,
                    },
                    body,
                    true,
                    ret => {
                        CISLog.LogD("signin server ret: " + JSON.stringify(ret))
                        let accountId = JSON.parse(ret).userId
                        if (keychainGuid === "") {
                            CISKeyChain.SetKeyChainUser(accountId, guid)
                        }
                        this._account = accountId
                        //new user send analytics
                        if(signinRet.isNew)
                        {
                            CISLog.LogD("is new user, send resiger account")
                            CISAnalyticsManager.RegisterAccount(accountId)
                        }
                        //send start session
                        CISAnalyticsManager.StartSession(accountId)
                        callback(APIResult.Success(accountId))
                    },
                    error => {
                        CISLog.LogD("accoutme failed: " + error)
                        callback(APIResult.Error(CISSigninRetCode.AccoutmeFailed, error))
                    }
                )
            },
            error => {
                CISLog.LogD("signin failed: " + error)
                callback(APIResult.Error(CISSigninRetCode.SigninFailed, error))
            }
        )
    }
    public static GetAccountId(): string {
        return this._account
    }

    public static GetSessionKey(): string {
        return this._authorization
    }
}

export class CISIAPManager {

    private static products: { [sku: string]: IAPProductInfo; } = {}
    private static storekitProtocol: string = "com.cis.storekit"

    public static InitIAP(products: { [sku: string]: IAPProductInfo }, callback: (ret: APIResult) => void) {
        CISLog.LogD("TS init iap")
        this.products = products;
        this.Send_InitIAP(this.storekitProtocol, callback)
    }
    //refresh
    public static RefreshProducts(callback:(ret:APIResult) => void) {
        CISLog.LogD("TS RefreshProducts")
        this.Send_RefreshProducts(this.storekitProtocol, this.GetSkus(), (ret) => {
            let result = JSON.parse(ret).res
            if (!result.success) {
                callback(result)
                return
            }
            result.data.forEach((element: IAPProductInfo) => {
                //set product
                this.products[element.sku] = element
            });
            CISLog.LogD("TS products after refresh:" + JSON.stringify(this.products))
            callback(result)
        })
    }

    //purchase
    public static PurchaseProduct(sku: string, callback: (ret: APIResult) => void) {
        let accountId: string = CISLoginManager.GetAccountId()
        if (!accountId) {
            callback(APIResult.Error(CISIAPRetCode.NeedLogin, "need login first"))
            return
        }
        //check sku
        let productInfo: IAPProductInfo = this.GetProduct(sku)
        if (!productInfo) {
            callback(APIResult.Error(CISIAPRetCode.ProductNotFound, "sku not found in product list"))
            return
        }
        var request: PurchaseRequest = {
            sku: productInfo.sku,
            name: productInfo.name,
            desc: productInfo.desc,
            price: productInfo.price,
            currencyCode: productInfo.currencyCode,
            clientID: accountId,
        }

        this.CreateCISOrder(request.sku, (ret) => {
            if (!ret.success) {
                callback(ret)
                return;
            }

            request.cisOrderID = ret.data
            this.Send_PurchaseProduct(this.storekitProtocol, request, (ret) => {
                CISLog.LogD("purchase native ret:" + JSON.stringify(ret))
                let result = JSON.parse(ret).res
                if (!result.success) {
                    callback(result)
                    return
                }
                let transaction = result.data
                //verify order with server
                this.VerifySDKOrder(transaction, (ret) => {
                    CISLog.LogD("purchase verify: " + JSON.stringify(ret))
                    if (!ret.success) {
                        callback(ret)
                        return
                    }
                    // query the deal
                    this.QueryDeal(transaction.purchaseRequest.cisOrderID, 1000, (ret) => {
                        callback(ret)
                    })
                })
            })
        })
    }
    //restore
    public static RestorePurchase() {
        this.Send_RestorePurchase(this.storekitProtocol, (ret) => {
            let result = JSON.parse(ret).restoreList
            if (!result.success) {
                return
            }
            for (var transaction of result.data) {
                CISLog.LogD("transaction:" + JSON.stringify(transaction))
                //set product
                //create cis order
                this.CreateCISOrder(transaction.purchaseRequest.sku, (ret) => {
                    if (!ret.success) {
                        return
                    }
                    transaction.purchaseRequest.cisorderid = ret.data
                    transaction.purchaseRequest.clientID = CISLoginManager.GetAccountId()
                    this.VerifySDKOrder(transaction, (ret) => {
                        CISLog.LogD("restore verify failed" + JSON.stringify(ret))
                        if (!ret.success) {
                            return
                        }
                    })
                })
            }
        })
    }
    //helper
    public static CreateCISOrder(sku: string, callback: (ret: APIResult) => void) {
        let product = this.GetProduct(sku)
        http.httpPost(
            "https://api.cisgames.cn/service/iap/IAP_CreateCISOrder",
            {
                UserId: CISLoginManager.GetAccountId(),
                Authorization: CISLoginManager.GetSessionKey(),
            },
            {
                Sku: product.sku,
                price: product.price,
                cischannel: "appstore"
            },
            true,
            ret => {
                CISLog.LogD("http iap create order ret:" + JSON.stringify(ret))
                let respond = JSON.parse(ret)
                if (respond.result === "OK") {
                    callback(APIResult.Success(respond.message))
                }
                else {
                    callback(APIResult.Error(CISIAPRetCode.CreateOrderFailed, respond.message, CISIAPRetCode.CreateOrderFailed))
                }
            },
            error => {
                CISLog.LogD("http iap create order failed:" + JSON.stringify(error))
                callback(APIResult.Error(CISIAPRetCode.CreateOrderFailed, "create order failed", CISIAPRetCode.CreateOrderFailed))
            }
        )
    }

    public static VerifySDKOrder(transaction: TransactionInfo, callback: (ret: APIResult) => void) {
        http.httpPost(
            "https://api.cisgames.cn/service/iap/iOS_IAP_Verify_UnityIAPVersion",
            null,
            {
                clientid: transaction.purchaseRequest.clientID,
                verifycode: transaction.token,
                transactionid: transaction.transactionID,
                devicetype: "",
                price: transaction.purchaseRequest.price,
                currencycode: transaction.purchaseRequest.currencyCode,
                cisorderid: transaction.purchaseRequest.cisOrderID,
            },
            true,
            verifyRet => {
                CISLog.LogD("verifyorder: " + verifyRet);
                let result = JSON.parse(verifyRet)
                if (result.result != "success") {
                    callback(APIResult.Error(CISIAPRetCode.PurchasePending, "order not found"))
                    return
                }
                if (result.message === "invalid") {
                    callback(APIResult.Error(CISIAPRetCode.PurchaseFailed, "purchase invalid"))
                    return
                }
                if (result.message === "processed" || result.message === "unprocessed") {
                    this.Send_ConfirmPurchase(this.storekitProtocol, transaction)
                    //query server for deal
                    callback(APIResult.Success(verifyRet))
                }
                else {
                    CISLog.LogD("send unknown")
                    callback(APIResult.Error(CISIAPRetCode.PurchaseFailed, "unknown error"))
                }
            },
            error => {
                callback(APIResult.Error(CISIAPRetCode.PurchaseFailed, error))
            }
        )
    }

    //server query

    public static async QueryDeal(cisOrderId: string, delayms: number = 500, callback: (ret: APIResult) => void) {
        await delay(delayms)
        this.IAPQueryAll((ret) => {
            if (!ret.success) {
                callback(ret)
                return
            }
            for (let transaction of ret.data.unprocessed) {
                if (transaction.cisOrderID === cisOrderId) {
                    callback(APIResult.Success(transaction))
                    return;
                }
            }
            callback(APIResult.Error(CISIAPRetCode.PurchasePending, "query order failed, try again later"))
        })
    }

    public static IAPQueryAll(callback: (ret: APIResult) => void) {
        http.httpPost(
            "https://api.cisgames.cn/service/iap/IAP_QueryAll",
            null,
            {
                clientid: CISLoginManager.GetAccountId()
            },
            true,
            ret => {
                CISLog.LogD("queryall " + JSON.stringify(ret))
                callback(APIResult.Success(ret))
            },
            error => {
                callback(APIResult.Error(CISIAPRetCode.CreateOrderFailed, error, CISIAPRetCode.CreateOrderFailed))
            }
        )
    }

    public static MarkProcessed(transactionId: string, callback: (ret: APIResult) => void) {
        CISLog.LogD("mark processsed for id:" + transactionId)
        http.httpPost(
            "https://api.cisgames.cn/service/iap/IAP_Processed",
            null,
            {
                clientid: CISLoginManager.GetAccountId(),
                trans: transactionId
            },
            true,
            ret => {
                CISLog.LogD("mark processsed " + JSON.stringify(ret))
                callback(APIResult.Success("ok"))
            },
            error => {
                callback(APIResult.Error(-1, error))
            }
        )
    }

    //msg to native
    public static iapMoudle: string = "CISIAPManager"
    public static Send_InitIAP(protocol: string, callback: (ret: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.iapMoudle, "InitSDK::", protocol, callback)
    }

    public static Send_RefreshProducts(protocol: string, skus: string[], callback: (ret: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.iapMoudle, "RefreshProducts::WithSkus:", protocol, callback, JSON.stringify(skus))
    }

    public static Send_PurchaseProduct(protocol: string, request: PurchaseRequest, callback: (ret: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.iapMoudle, "PurchaseProduct::WithRequest:", protocol, callback, JSON.stringify(request))
    }

    public static Send_RestorePurchase(protocol: string, callback: (ret: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.iapMoudle, "RestorePurchase::", protocol, callback)
    }

    public static Send_ConfirmPurchase(protocol: string, transaction: TransactionInfo) {
        APIDispatcher.getInstance().SendNativeMessage(this.iapMoudle, "ConfirmPurchase:WithTransaction:", protocol, JSON.stringify(transaction));
    }

    //helper
    public static GetProduct(sku: string): IAPProductInfo {
        CISLog.LogD("products" + JSON.stringify(this.products))
        return this.products[sku]
    }
    public static GetSkus(): string[] {
        var skus: string[] = []
        for (let sku in this.products) {
            skus.push(sku)
        }
        return skus
    }

    public static GetAllProduct() : {[sku:string]:IAPProductInfo}
    {
        return this.products
    }

}

export class CISAdManager {
    public static adModule: string = "CISAdManager"
    public static tradplusProtocol: string = "com.cis.tradplus"
    

    public static InitAd(placementId: string, callback: (result: any) => void) {
        let data = { unitid: placementId, };
        let dataStr = JSON.stringify(data);
        this.Send_InitAd(this.tradplusProtocol,dataStr,callback)
    }

    public static InitPlacements(placementId: string) {
        APIDispatcher.getInstance().SendNativeMessage(this.adModule, "InitPlacements::", this.tradplusProtocol, placementId)
    }

    public static LoadVideo(placementId: string, callback: (result: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.adModule, "LoadVideoAd::WithPlacement:", this.tradplusProtocol, callback, placementId);
    }

    public static ShowVideo(placementId: string, callback: (result: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.adModule, "ShowVideoAd::WithPlacement:", this.tradplusProtocol, callback, placementId);
    }

    public static IsVideoAdReady(placementId: string): boolean {
        return APIDispatcher.getInstance().SendNativeMessageCall(this.adModule, "IsVideoAdReady:WithPlacement:", this.tradplusProtocol, placementId);
    }

    public static ReportQueryAd() {
        APIDispatcher.getInstance().SendNativeMessageCall("CISApp", "SendMsgWithProtocol:MsgId:MethodName:", this.tradplusProtocol, APICallbackResolver.genMsgId(),"ReportQueryAd");
    }

    public static Send_InitAd(protocol: string, data: string, callback: (result: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.adModule, "InitSDK::WithData:", protocol, callback, data)
    }

    public static Send_InitPlacements(protocol: string, placementId: string) {
        APIDispatcher.getInstance().SendNativeMessage(this.adModule, "InitPlacements::", protocol, placementId)
    }

    public static Send_LoadVideo(protocol: string, placementId: string, callback: (result: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.adModule, "LoadVideoAd::WithPlacement:", protocol, callback, placementId);
    }

    public static Send_ShowVideo(protocol: string, placementId: string, callback: (result: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback(this.adModule, "ShowVideoAd::WithPlacement:", protocol, callback, placementId);
    }

    public static Send_IsVideoAdReady(protocol: string, placementId: string): boolean {
        return APIDispatcher.getInstance().SendNativeMessageCall(this.adModule, "IsVideoAdReady:WithPlacement:", protocol, placementId);
    }

    public static Send_ReportQueryAd(protocol: string) {

    }
    //end of ad
}

export class CISAnalyticsManager {
    public static analyticsModule: string = "CISAnalyticsManager"
    public static afProtocol: string = "com.cis.appsflyer"
    public static taProtocol: string = "com.cis.thinkingdata"
    public static protocols: string[] = ["com.cis.appsflyer","com.cis.thinkingdata"]

    public static InitSDK(data:Map<string,string>)
    {
        this.protocols.forEach(p => {
            this.Send_InitSDK(p,data)
        });
    }

    public static LogTransaction(item: string, transId: string, sku: string, price: number, currencyCode: string, data: any) {
        this.protocols.forEach(p => {
            this.Send_LogTransection(p, item, transId, sku, price, currencyCode, data)
        });
    }

    public static RegisterAccount(userId: string) {
        this.protocols.forEach(p => {
            this.Send_RegisterAccount(p, userId)
        });
    }

    public static StartSession(userId: string) {
        this.protocols.forEach(p => {
            this.Send_StartSession(p, userId)
        });
    }

    public static LogEvent(name: string, data: any) {
        this.protocols.forEach(p => {
            this.Send_LogEvent(p,name,data)
        });
    }

    public static Send_InitSDK(protocol: string, data: Map<string, string>) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "InitSDK::", protocol, JSON.stringify(data));
    }

    public static Send_LogEvent(protocol: string, name: string, data: any) {

        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "LogEvent:::", protocol, name, JSON.stringify(data));
    }

    public static Send_LogTransection(protocol: string, item: string, transId: string, sku: string, price: number, currencyCode: string, data: any) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "LogTransection:::::::", protocol, item, transId, sku, price, currencyCode, JSON.stringify(data));
    }

    public static Send_LogException(protocol: string, desc: string, isFatal: boolean, exceptType: string, stackTrace: string, data: Map<string, string>) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "LogException::::::", protocol, desc, isFatal, exceptType, stackTrace, JSON.stringify(data));
    }

    public static Send_LogSpecialEvent(protocol: string, eventType: string, data: Map<string, string>) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "LogSpecialEvent:::", protocol, eventType, JSON.stringify(data));
    }

    public static Send_LogUserData(protocol: string, userId: string, gender: string, age: number, version: string) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "LogUserData:::::", protocol, userId, gender, age, version);
    }

    public static Send_RegisterAccount(protocol: string, userId: string) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "RegisterAccount::", protocol, userId);

    }

    public static Send_StartSession(protocol: string, userId: string) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "StartSession::", protocol, userId);
    }

    public static Send_EndSession(protocol: string, userId: string) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "EndSession::", protocol, userId);
    }

    public static Send_RegistSuperProperty(protocol: string, data: Map<string, string>) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "RegistSuperProperty::", protocol, JSON.stringify(data));
    }

    public static Send_UnregisterSuperProperty(protocol: string, keys: string) {
        APIDispatcher.getInstance().SendNativeMessage(this.analyticsModule, "UnregisterSuperProperty::", protocol, keys);
    }
}

export class CISATT {
    public static RequestTrackingAuth(callback: (ret: any) => void) {
        APIDispatcher.getInstance().SendNativeMessageWithCallback("CISSupplyManager", "RequestTrackingAuth::", "com.cis.att", callback);
    }
}

class CISKeyChain {
    public static KeychainPutString(key: string, val: string, service: string) {
        jsb.reflection.callStaticMethod("CISKeyChainPlugin", "KeychainPutString:value:service:", key, val, service);
    }

    public static SetKeyChainUser(userId: string, guid: string) {
        jsb.reflection.callStaticMethod("CISKeyChainPlugin", "setKeyChainUser:uuid:", userId, guid);
    }

    public static GetKeyChainUser(): string {
        return jsb.reflection.callStaticMethod("CISKeyChainPlugin", "getKeyChainUser:", "");
    }
}

export class CISNativeAPI {
    public static IsTestFlight(): boolean {
        var ret = APIDispatcher.getInstance().SendNativeMessageCall("CISApp", "SendMsgCallWithProtocol:MethodName:", "com.cis.native.ios", "GetIsSandboxReceipt");
        CISLog.LogD("sandbox ret " + JSON.stringify(ret))
        return JSON.parse(ret).isSandbox;
    }

    public static SetSDKDebugVal(val : boolean): void {
        jsb.reflection.callStaticMethod("CISApp", "SetSDKDebug:", String(val));
    }

    public static SetLogVerbVal(val : boolean): void {
        jsb.reflection.callStaticMethod("CISApp", "SetLogVerb:", String(val));
    }
}

class CISTestAPI {
    public static appModule: string = "CISApp";
    public static SendNativeMsg(msg: string) {
        jsb.reflection.callStaticMethod(this.appModule, "DispatchMessage:", msg);
    }

    public static SendNativeMsgWithCallback(msg: string, callback: (result: any) => void) {
        let msgId = APICallbackResolver.genMsgId();
        if (callback != null) {
            APICallbackResolver.RegisterCallback(msgId, callback);
        }
        jsb.reflection.callStaticMethod(this.appModule, "DispatchMessage:", msg);
    }

    public static SendNativeMsgCall(msg: string): any {
        var ret = jsb.reflection.callStaticMethod(this.appModule, "DispatchMessageCall:", msg);
        return ret;
    }
}

export interface PurchaseRequest {
    sku: string
    name?: string
    desc?: string
    price?: number
    currencyCode?: string
    cisOrderID?: string
    clientID?: string
    meta?: any
}

interface TransactionInfo {
    purchaseRequest: PurchaseRequest
    transactionID: string
    token: string
    ptype: IAPProviderType
    extra: any
}

export interface IAPProductInfo {
    sku: string
    name: string
    currencyCode: string
    price: number
    type?: IAPProductType
    desc?: string
    description?: string
    price_original?: number
    product_origin?: CISIAPProductOrigin
    moreinfos?: any
}

export interface IAPDeal {
    readonly transactionID: string
    readonly payItem: string
    readonly cisOrderID: string
    readonly purchaseAt: number
    readonly processed: boolean
    readonly clientID: string
    readonly provider: number
    readonly CancellationdataMs: number
}

interface IAPQueryAllResult {
    unprocessed: []
    processed: []
}

enum IAPProviderType {
    APPLE,
}

export enum IAPProductType {
    Consumable,
    NonConsumable,
    Subscription,
}

export enum CISIAPProductOrigin {
    Client,
    Remote,
    SDK,
}
enum CISIAPRetCode {
    Success = 0,
    ProductNotFound = 9001,
    SDKNotSupported = 9002,
    PurchaseFailed = 9003,
    PurchaseCancel = 9004,
    PurchasePending = 9005,
    CreateOrderFailed = 9006,
    RequirePermissionGP = 9007,
    QRNotSupport = 9008,
    NeedLogin = 9009,
}
enum CISSigninRetCode {
    Success = 0,
    SigninFailed = 8001,
    AccoutmeFailed = 8002,
}
class Guid {
    static newGuid() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0,
                v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
}

function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}