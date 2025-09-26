import GameDataManager from "../../DataManager/GameDataManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import { MaterialTbl } from "../../tblDataManager/MaterialTbl";
import Loader from "../../Utils/Loader";
import RaceData from "../Data/RaceData";
import { RaceOrder } from "../Data/RaceOrderManager";
import RaceEventName from "../Event/RaceEventName";

const { ccclass, property } = cc._decorator;
@ccclass
export default class RaceManufactureItem extends BaseComp {
    @property(cc.Label)
    timer: cc.Label = null;

    @property(cc.Sprite)
    icon: cc.Sprite = null;

    @property(cc.Sprite)
    progress: cc.Sprite = null;

    @property([cc.Node])
    finishNodes: cc.Node[] = [];

    @property(cc.Node)
    bgNode: cc.Node = null;

    private order: RaceOrder;

    private currentImg: string = null;

    setState(info: RaceOrder | undefined) {
        let now = GameDataManager.s_instance.getPerformTime();
        this.finishNodes.forEach(node => node.active = false);
        this.order = info;
        if (info && now - info.stamp > 500) {
            this.bgNode.active = false;
            this.getComponent(cc.Sprite).enabled = true;
            this.icon.node.active = true;
            this.timer.node.active = true;

            let tbl: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(info.formulaId);
            if (tbl.Image !== this.currentImg) {
                this.currentImg = tbl.Image;
                Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
                    this.icon.spriteFrame = sp;
                    this.icon.node.scale = 50 / sp.getRect().height;
                })
            }


            let surplus = this.order.timer - now + this.order.stamp;
            if (surplus <= 0) {
                this.finishNodes.forEach(node => node.active = true);
                this.timer.node.active = false;
                this.progress.fillRange = 1;
                // this.node.zIndex = 2;
                if (!this.node.getComponent(cc.Animation).getAnimationState('Manu_Finsh').isPlaying) {
                    this.node.getComponent(cc.Animation).play();
                }
            } else {
                this.timer.node.active = true;
                this.timer.string = Math.ceil(surplus / 1000).toString() + "s";
                this.progress.fillRange = 1 - surplus / this.order.timer;
                // this.node.zIndex = 1;
                this.node.getComponent(cc.Animation).getAnimationState('Manu_Finsh').stop();
                let animation = this.node.getComponent(cc.Animation);
                // 获取当前播放的动画
                let curAniClipName = "Manu_Finsh";
                // 从第一帧开始播放动画
                animation.play(curAniClipName, 0);
                // 采样第一帧状态
                animation.sample(curAniClipName);
                // 停止播放，让状态停在第一帧。
                animation.stop();
            }
        } else {
            this.bgNode.active = true;
            this.getComponent(cc.Sprite).enabled = false;
            this.icon.node.active = false;
            this.timer.node.active = false;

        }
    }

    onClicked(e?: cc.Event) {
        if (!this.order) {
            Dispatcher.dispatchEvent(RaceEventName.openMakeWnd);
            return;
        }
        let now = GameDataManager.s_instance.getPerformTime();
        let complete = this.order.timer + this.order.stamp - now <= 0;
        if (complete) {
            RaceData.s_instance.getManager("Order").completeOrder(this.order.orderId);
        }
    }

}
