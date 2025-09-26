import { FirstArg } from "../Window/WindowName";
import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import SDKManager from "../DataManager/SDKManager";
import { SaveLocalDataConfigHelper } from "../DataTool/SaveLocalDataConfigHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { DataModel } from "../Model/GModel";
import { DataCache, NetWorkDataCache } from "./DataCache";
import { BaseGameServerNotify, GameServerMessageType, GameErrorInfo, BaseGameServerResponse } from "./MessageProtocol";

export default class GServer {

    private ws: WebSocket;
    private cbMap: Map<number, Function> = new Map();

    private _requstId = 1;
    private _cache = new DataCache();
    get cache(): NetWorkDataCache { return this._cache.data }

    /** 登录 */
    login() {
        this._cache = new DataCache();
        return new Promise<void>((resolve, reject) => {
            NetworkManager.request("game/login", {}, { autoTip: false }).then(res => {
                if (res.errCode === 0) {
                    GameDataManager.s_instance.setDateNow(res.time);
                    GameDataManager.s_instance.setUserId(res.playerId);
                    SaveLocalDataConfigHelper.s_instance.saveDataItem("lastLoginId", res.playerId);
                    if (res.playerGroup === 99) {
                        GameDef.Debug.GM = true;
                    } else if (GameDef.isBrowserTest) {
                        // do nothing
                    } else if (cc.sys.isNative) {
                        if (GameDef.SystemInclude.serverCode == "loongcheer") {
                            console.log("打开log");
                            if (SDKManager.s_instance.getChannel().loadingData) {
                                let _loadingData = JSON.parse(SDKManager.s_instance.getChannel().loadingData);
                                if (!_loadingData["isLog"]) {
                                    console.log = cc.log = () => { };
                                }
                            }
                        } else {
                            console.log = cc.log = () => { };
                        }
                    }
                    // if (res.newUser) {
                    //     SDKManager.s_instance.onEvent("Register", { Register_Count: 1 });
                    // }
                    this.initGameServerConnection(res.gameServerUrl)
                        .then(resolve)
                        .catch(reject);
                    return;
                } else if (res.errCode === 1021) {
                    WindowHelper.s_instance.openWnd("Message", () => cc.game.end(),
                        [MultilingualAllCode.GServer.text1 + SDKManager.s_instance.getChannel().qq]
                    );
                    return;
                } else if (res.errCode === 7777) {
                    // 账号异常
                    const after = res.showQQ ? SDKManager.s_instance.getChannel().qq : "";
                    WindowHelper.s_instance.openWnd("Message", () => {
                        cc.game.end();
                    }, [res.tip.replace("【id】", res.playerId.toString()) + after]);
                } else if (res.errCode === 8888) {
                    // 停服或其他需要下线的原因
                    const after = res.showQQ ? SDKManager.s_instance.getChannel().qq : "";
                    WindowHelper.s_instance.openWnd("Message", () => cc.game.end(), [res.tip + after]);
                    return;
                } else {
                    WindowHelper.s_instance.openWnd("Message", () => cc.game.end(),
                        [LanguageTool.paramAppend(MultilingualAllCode.GServer.text2_rep, [`${res.errCode}`]) + SDKManager.s_instance.getChannel().qq]
                    );
                    return;
                }
            })
        })
    }

    private initGameServerConnection(gameServerUrl: string) {
        return new Promise<void>((resolve, reject) => {
            console.log(`game server link init url ${gameServerUrl}`);
            this.initWebSocket(gameServerUrl, resolve);
        })
    }

    private initWebSocket(wsUri: string, loginSuccCb: Function) {
        const websocket = new WebSocket(wsUri);
        this.ws = websocket;
        websocket.onopen = (evt) => {
            console.log(`game server link inited url: ${wsUri}`);
            this.initCache().then(() => {
                window["GModel"] = new DataModel();
                loginSuccCb();
                this.request("addItem", { item: { id: 30001, count: 500 } });
                this.request("addItem", { item: { id: 1, count: 1000 } });
            })
        };
        websocket.onclose = (evt) => {
            console.log('game server link closed', evt);
        };
        websocket.onmessage = (evt) => {
            // console.log('game server link message', evt.data);
            const data = JSON.parse(evt.data);
            console.log('game server link message', data);
            if (data.requestId) {
                // 由客户端请求服务器返回的数据
                const cb = this.cbMap.get(data.requestId);
                if (cb) {
                    this.cbMap.delete(data.requestId);
                    cb(data);
                } else {
                    console.error(`game server link requestId:${data.requestId} callback not found`)
                }
            } else {
                // 服务器主动发送的数据
                this.handleServerMessage(data);
            }

        };
        websocket.onerror = (evt) => {
            console.error('game server link error', evt);
        };
        return websocket;
    }

    private handleServerMessage(m: BaseGameServerNotify) {
        // 处理服务器主动发送的数据
        if (m.kind === "cache") {
            // 如果是缓存刷新，默认是部分刷新
            this._cache.handleUpdateMessage(m)
        } else if (m.kind === "error") {
            ToastHelper.showTip(m.data.msg)
        }
    }

    /** 
     * 向服务器发起请求
     *  @param path 请求的路由
     *  @param param 请求的参数
     *  @param option.errorHandler 自定义错误处理（可选），只有在错误码非0时调用
     * */
    request<T extends keyof GameServerMessageType>(
        path: T,
        param: FirstArg<GameServerMessageType[T]>,
        option: {
            errorHandler?: (info: GameErrorInfo) => void,
        } = {}
    ): Promise<ReturnType<GameServerMessageType[T]>> {
        return new Promise((resolve, reject) => {
            const requestId = this._requstId++;
            const begin = Date.now()
            this.cbMap.set(requestId, (data: BaseGameServerResponse<T>) => {
                if (data.errInfo.code == 0) {
                    console.log(`ws delay:${Date.now() - begin}ms requestId:${requestId} path:${path}`, data)
                    resolve(data.data);
                } else {
                    if (option.errorHandler) {
                        option.errorHandler(data.errInfo)
                    } else {
                        ToastHelper.showTip(data.errInfo.msg)
                    }
                    reject();
                }
            });
            const msg = JSON.stringify({ path, requestId, param });
            console.log("send message", msg);
            this.ws.send(msg);
        })
    }

    private initCache() {
        return new Promise((resolve, reject) => {
            this.request("initCache", { key: Object.keys(this.cache) })
            this._cache.waitInitCache(resolve)
        })
    }


}
declare global {
    /** 游戏服务器通讯模块 */
    const GServer: GServer;
}
window["GServer"] = new GServer();