import { CISAppConfig } from "./CISFrameworkCocosAPI";

const {ccclass, property} = cc._decorator;

export class APIResult
{
    public success  : boolean
    public data     : any
    public error    : APIError

    public static Success(data:any) : any
    {
        var ret = new APIResult()
        ret.success = true
        ret.data = data
        return ret
    }

    public static Error(code:number, message:string, rawcode:number = -1) : any
    {
        var ret = new APIResult()
        ret.success = false
        var err = new APIError()
        err.code = code
        err.message = message
        err.rawcode = rawcode
        ret.error = err
        return ret
    }
}


export class APIError
{
    public code     : number
    public message  : string
    public rawcode  : number
}
export class APIMessage{

    SessionId : number   
    MessageId : number
    Protocol  : string
    Method    : string
    Data      : string

    public static readonly KEY_PROTOCOL : string  = "@PRTO"
    public static readonly KEY_METHOD   : string  = "@MET"
    public static readonly KEY_MSGID    : string  = "@MID"
    public static readonly KEY_DATA     : string  = "@DATA"

    public static Create(protocol : string, method : string, parameters : any) : APIMessage
    {
        return null;
    }

    public static ParseFromJson(json : string) : APIMessage
    {
        let msg : Map<string, any> = JSON.parse(json); 
        var apiMsg       = new APIMessage();
        apiMsg.MessageId = msg[this.KEY_MSGID];
        apiMsg.Protocol  = msg[this.KEY_PROTOCOL];
        apiMsg.Method    = msg[this.KEY_METHOD];
        apiMsg.Data      = json;
        return apiMsg;
    }

    public getProperty(key:string) : any
    {
        return this.Data[key];
    }
}

export class APICallbackResolver
{
    private static m_callbacks : Map<number, any> = new Map<number, any>()
    private static s_msgId : number = 0;

    constructor() 
    { 
        APICallbackResolver.m_callbacks = new Map<number, any>()
    }

    public static RegisterCallback(msgId : number, callback : any)
    {
        if(callback == null) return;
        this.m_callbacks.set(msgId, callback);
    }

    public static RemoveCallbck(msgId : number)
    {
        this.m_callbacks.delete(msgId)
    }

    public static ResolveCallback(msgId : number) : any
    {
        var resolved = this.m_callbacks.get(msgId);
        this.m_callbacks.delete(msgId);
        return resolved;
    }

    public static LogAll()
    {
        this.m_callbacks.forEach((val : any, key: number) => {
            CISLog.LogD("key" + key + "value" + val);
        });
    }

    public static genMsgId() : number
    {
        this.s_msgId++;
        return this.s_msgId;
    }

}

@ccclass
export class APIDispatcher extends cc.Component
{

    private static instance: APIDispatcher;

    private constructor() { 
        super(); 
    }

    public static getInstance(): APIDispatcher {
        if (!APIDispatcher.instance) {
            APIDispatcher.instance = new APIDispatcher();
        }
        return APIDispatcher.instance;
    }

    public OnReceiveMsg(msg : string)
    {
        let apiMsg : APIMessage = APIMessage.ParseFromJson(msg);
        let callback = APICallbackResolver.ResolveCallback(apiMsg.MessageId);
        if(callback == null)
        {
            CISLog.LogD("TS callback resovle failed")
            return;
        }
        CISLog.LogD("TS OnReceive:" + apiMsg.Data)
        callback(apiMsg.Data);
    }

    SendNativeMessageCall(module:string, method:string, protocol:string, ...parameters:any[]) : any
    {
        var ret = jsb.reflection.callStaticMethod(module ,method, protocol,...parameters);
        return ret;
    }

    SendNativeMessageWithCallback (module:string, method:string, protocol:string, callback:(ret:any)=> void, ...parameters:any[]): any
    {
        //regist callback with msgId
        let msgId = APICallbackResolver.genMsgId();
        if(callback != null)
        {
            APICallbackResolver.RegisterCallback(msgId, callback);
        }
        jsb.reflection.callStaticMethod(module, method, protocol, msgId, ...parameters);
    }

    SendNativeMessage (module:string, method:string, protocol:string, ...parameters:any[]): any
    {
        jsb.reflection.callStaticMethod(module, method, protocol, ...parameters);
    }
}

export class CISLog
{
    public static LogD(msg:string)
    {
        if(CISAppConfig.IsDebugMode())
        {
            console.log(msg)
        }
    }
}
