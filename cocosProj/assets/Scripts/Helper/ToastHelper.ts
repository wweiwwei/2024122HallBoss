import WindowName from "../Window/WindowName";
import DebugToast from "../Components/UI/DebugToast";
import GoodsAwards from "../Components/UI/GoodsAward";
import MakeEffect from "../Components/UI/MakeEffect";
import ObtainEffect from "../Components/UI/ObtainEffect";
import RewardEffect from "../Components/UI/RewardEffect";
import Tip from "../Components/UI/Tip";
import Toast from "../Components/UI/Toast";
import GameDef from "../Config/GameDef";
import NodePoolManager from "../DataManager/NodePoolManager";
import PlayerManager from "../DataManager/PlayerManager";
import SoundTool from "../DataTool/SoundTool";

const debug = false;

export default class ToastHelper {
    static showToast(str?: string, worldPos?: cc.Vec2) {
        GAssets.load(WindowName.Toast, cc.Prefab, function (err, prefab: cc.Prefab) {
            if (err == null) {
                let node = cc.instantiate(prefab);
                cc.director.getScene().addChild(node);
                node.getComponent(Toast).setData(str);
                if (worldPos) {
                    node.setPosition(worldPos);
                } else {
                    node.setPosition(cc.v2(cc.winSize.width / 2, cc.winSize.height * 0.5));
                }
            } else {
                console.log(err);
            }
        });
    }


    static showTip(str?: string, position?: cc.Vec2) {
        GAssets.load(WindowName.Tip, cc.Prefab, function (err, prefab: cc.Prefab) {
            if (err == null) {
                let node = cc.instantiate(prefab);
                cc.director.getScene().addChild(node);
                node.getComponent(Tip).setData(str);
                if (position) {
                    node.setPosition(position);
                } else {
                    node.setPosition(cc.v2(cc.winSize.width / 2, cc.winSize.height * 0.5));
                }
            } else {
                console.log(err);
            }
        });
    }

    static showDebugToast(str?: string) {
        if (!debug) return;
        GAssets.load(WindowName.DebugToast, cc.Prefab, function (err, prefab: cc.Prefab) {
            if (err == null) {
                let node = cc.instantiate(prefab);
                cc.director.getScene().addChild(node);
                node.getComponent(DebugToast).setData(str);
                node.setPosition(cc.v2(cc.winSize.width / 2, cc.winSize.height * 0.5));
            } else {
                console.log(err);
            }
        });
    }

    /**
    * type,0代表金币,1代表钻石
    */
    static showRewardEffect(originWorldPos: cc.Vec2, type: number, finalWorldPos?: cc.Vec2, cb?: Function) {
        GAssets.load(WindowName.RewardEffect, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                let node = cc.instantiate(prefab);
                cc.find("Canvas").addChild(node);
                node.getComponent(RewardEffect).init(originWorldPos, type, finalWorldPos, cb);
            } else {
                console.log(err);
            }
        })
    }

    /**
    * type,0代表金币,1代表钻石,2代表奖杯，其他ID为物品
    */
    static showObtainEffect(originWorldPos: cc.Vec2, type: number, count?: number, finalWorldPos?: cc.Vec2, cb?: Function) {
        NodePoolManager.s_instance.getObtainEffectNodePool().then(node => {
            if (node == null || node.name != "ObtainEffect") return;
            cc.find("Canvas").addChild(node);
            node.getComponent(ObtainEffect).init(originWorldPos, type, count, finalWorldPos, cb);
        })
    }

    static showMakeEffect(originWorldPos: cc.Vec2, type: number, finalWorldPososition: cc.Vec2, cb?: Function) {
        GAssets.load(WindowName.MakeEffect, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                let node = cc.instantiate(prefab);
                cc.find("Canvas").addChild(node);
                node.getComponent(MakeEffect).init(originWorldPos, type, finalWorldPososition, cb);
            } else {
                console.log(err);
            }
        })
    }

    private static preShowGoodRewardTime = 0;
    private static GoodRewardQueue: Function[] = [];

    static showGoodsReward(id: number, count: number = 1, isMineItem = false, level: number = 0) {
        // if (id === 2 && PlayerManager.s_instance.isTrophyLimit()) {
        //     console.log("不能领取奖杯", PlayerManager.s_instance.getTrophy());
        //     return;
        // }
        if (ToastHelper.GoodRewardQueue.length > 3) return;
        if (Date.now() - this.preShowGoodRewardTime > 200) {
            ToastHelper.DoShowGoodsReward(id, count, isMineItem, level);
        } else {
            ToastHelper.GoodRewardQueue.push(() => {
                ToastHelper.DoShowGoodsReward(id, count, isMineItem, level);
            })
        }
    }

    private static DoShowGoodsReward(id: number, count: number = 1, isMineItem = false, level: number = 0) {
        this.preShowGoodRewardTime = Date.now();
        const checkQueue = () => {
            if (ToastHelper.GoodRewardQueue.length) {
                const cb = ToastHelper.GoodRewardQueue.shift();
                cb();
            }
        }
        if (count == 0) {
            checkQueue();
            return;
        }

        // Dispatcher.dispatchEvent(EventName.ToastMoveUp);
        NodePoolManager.s_instance.getGoodsAwardEffectNodePool().then(node => {
            if (node == null || node.name != "GoodsArward") return node.destroy();
            node.getComponent(GoodsAwards).init(id, count, isMineItem, level);
            SoundTool.playEffect(GameDef.SoundToast);
            cc.find("Canvas").addChild(node);
            setTimeout(() => {
                checkQueue();
            }, 200)
        });
    }
}