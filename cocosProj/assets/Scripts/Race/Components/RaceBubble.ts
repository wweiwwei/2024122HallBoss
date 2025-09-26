import { removeNode } from "../../Components/Games/RecruitBtn";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/RaceBubble")
export default class RaceBubble extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.SpriteFrame)
    coinImg: cc.SpriteFrame = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property(cc.Animation)
    anim: cc.Animation = null;

    private id: number;
    private timer: number = 0;

    private tbl: FacilityTbl;
    private bubbleShow = true;

    init(FacilityId: number, facilityNode: cc.Node, isShow: boolean = true) {
        this.id = FacilityId;
        const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(FacilityId);
        this.tbl = tbl;
        let comp = facilityNode.addComponent(removeNode);
        comp.removeNode = this.node;
        if (tbl.Type === 2) {
            this.iconSp.spriteFrame = this.coinImg;
            this.iconSp.node.scale = 0.9;
        } else {
            const materialId = tbl.Formula[0];
            Loader.loadMaterialImgById(materialId, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
                this.iconSp.node.scale = 0.5;
            })
        }
        if (isShow) {
            this._showBubble();
        } else {
            this.hideBubble();
        }
        // for(let i = 0; i < 3; ++i){
        //     this.node.children[i].active = isShow;
        // }
        this.refreshMaterialCount();
        this.scheduleOnce(() => {
            RaceData.s_instance.getManager("Facility").refreshMaterialStock(this.id);
            this.refreshMaterialCount();
        }, 0)
    }

    @message(RaceEventName.hideCreatorBubble)
    hideBubble() {
        this.bubbleShow = false;
        this._hideBubble();
    }

    @message(RaceEventName.showCreatorBubble)
    showBubble() {
        this.bubbleShow = true;
        this._showBubble();
    }

    private _hideBubble() {
        for (let i = 0; i < 3; ++i) {
            this.node.children[i].active = false;
        }
        this.getComponent(cc.Button).enabled = false;
    }

    private _showBubble() {
        this.getComponent(cc.Button).enabled = true;
        if (this.tbl.Type === 0) {
            if (RaceData.s_instance.getManager("Facility").getMaterialStock(this.id) > 0) {
                for (let i = 0; i < 3; ++i) {
                    this.node.children[i].active = true;
                }
            }
        } else if (this.tbl.Type === 2) {
            if (RaceData.s_instance.getManager("Facility").getMaterialStock(this.id) > 0) {
                for (let i = 0; i < 3; ++i) {
                    this.node.children[i].active = true;
                }
            }
        }
    }

    // 显示
    refreshMaterialCount() {
        if (this.tbl.Type === 0) {
            let count = RaceData.s_instance.getManager("Facility").getMaterialStock(this.id);
            let max = RaceData.s_instance.getManager("Facility").getMaterialMaxStock(this.id)
            this.countLbl.string = count.toString();
            if (count == 0) {
                this.anim.setCurrentTime(0);
                this.anim.stop();
                this._hideBubble();
            } else if (max <= count) {
                if (!this.anim.getAnimationState("Qipao").isPlaying) {
                    if (this.bubbleShow) {
                        this._showBubble();
                    }
                    this.anim.play(null, 0);
                }
            } else {
                this.anim.setCurrentTime(0);
                this.anim.stop();
                if (this.bubbleShow) {
                    this._showBubble();
                }
            }
        } else if (this.tbl.Type === 2) {
            let count = RaceData.s_instance.getManager("Facility").getMaterialStock(this.id);
            let max = RaceData.s_instance.getManager("Facility").getEntertainmentMax(this.id);
            this.countLbl.string = numToString.s_instance.getNumString(count);
            if (count == 0) {
                this.anim.setCurrentTime(0);
                this.anim.stop();
                this._hideBubble();
            } else if (max <= count) {
                if (!this.anim.getAnimationState("Qipao").isPlaying) {
                    if (this.bubbleShow) {
                        this._showBubble();
                    }
                    this.anim.play(null, 0);
                }
            } else {
                this.anim.setCurrentTime(0);
                this.anim.stop();
                if (this.bubbleShow) {
                    this._showBubble();
                }
            }
        }
    }

    update(dt) {
        this.timer += dt;
        if (this.timer >= 60) {
            RaceData.s_instance.getManager("Facility").refreshMaterialStock(this.id);
            this.refreshMaterialCount();
            this.timer -= 60;
        }
    }

    @message(RaceEventName.AkeyGet)
    onClicked() {
        if (this.tbl.Type === 0) {
            let count = RaceData.s_instance.getManager("Facility").getMaterialStock(this.id);
            if (count == 0) return;
            const node: cc.Node = this.node;
            const worldPos = node.convertToWorldSpaceAR(cc.v2());
            RaceData.s_instance.getManager("Facility").harvestMaterial(this.id, worldPos);
            this.refreshMaterialCount();
        } else if (this.tbl.Type === 2) {
            const node: cc.Node = this.node;
            const worldPos = node.convertToWorldSpaceAR(cc.v2());
            let count = RaceData.s_instance.getManager("Facility").getMaterialStock(this.id);
            if (count === 0) return;
            RaceData.s_instance.getManager("Facility").harvestMaterial(this.id, worldPos);
            ToastHelper.showGoodsReward(0, count);
            this.refreshMaterialCount();
        }
    }

}
