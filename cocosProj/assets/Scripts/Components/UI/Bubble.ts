import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import FacilityManager from "../../DataManager/FacilityManager";
import GuidanceManager from "../../DataManager/GuidanceManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import { removeNode } from "../Games/RecruitBtn";
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Bubble")
export default class Bubble extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.SpriteFrame)
    coinImg: cc.SpriteFrame = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property(cc.Animation)
    anim: cc.Animation = null;

    @property(cc.Node)
    guideNode: cc.Node = null;

    private id: number;
    private timer: number = 0;

    private tbl: FacilityTbl;
    private bubbleShow = true;

    init(FacilityId: number, facilityNode: cc.Node, isShow: boolean = true) {
        this.id = FacilityId;
        const tbl = GTable.getFacilityTblById(FacilityId);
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
            FacilityManager.s_instance.refreshMaterialStock(this.id);
            this.refreshMaterialCount();
        }, 0)
    }

    @message(EventName.hideCreatorBubble)
    hideBubble() {
        this.bubbleShow = false;
        this._hideBubble();
    }

    @message(EventName.showCreatorBubble)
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
        if (GameDef.SystemInclude.serverSettlement) {
            this.getComponent(cc.Button).enabled = true;
            if (this.tbl.Type === 0) {
                if (GModel.facility.getMaterialStock(this.id) > 0) {
                    for (let i = 0; i < 3; ++i) {
                        this.node.children[i].active = true;
                    }
                }
            } else if (this.tbl.Type === 2) {
                if (GModel.facility.getMaterialStock(this.id) > 0) {
                    for (let i = 0; i < 3; ++i) {
                        this.node.children[i].active = true;
                    }
                }
            }
        } else {
            this.getComponent(cc.Button).enabled = true;
            if (this.tbl.Type === 0) {
                if (FacilityManager.s_instance.getMaterialStock(this.id) > 0) {
                    for (let i = 0; i < 3; ++i) {
                        this.node.children[i].active = true;
                    }
                }
            } else if (this.tbl.Type === 2) {
                if (FacilityManager.s_instance.getMaterialStock(this.id) > 0) {
                    for (let i = 0; i < 3; ++i) {
                        this.node.children[i].active = true;
                    }
                }
            }
        }
    }

    // 显示
    @message(EventName.refreshFacilityMaterialStock)
    refreshMaterialCount() {
        if (GameDef.SystemInclude.serverSettlement) {
            if (this.tbl.Type === 0) {
                let count = GModel.facility.getMaterialStock(this.id);
                let max = GModel.facility.getMaterialMaxStock(this.id)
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
                let count = GModel.facility.getMaterialStock(this.id);
                let max = GModel.facility.getEntertainmentMax(this.id);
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
        } else {
            if (this.tbl.Type === 0) {
                let count = FacilityManager.s_instance.getMaterialStock(this.id);
                let max = FacilityManager.s_instance.getMaterialMaxStock(this.id)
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
                let count = FacilityManager.s_instance.getMaterialStock(this.id);
                let max = FacilityManager.s_instance.getEntertainmentMax(this.id);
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
    }

    update(dt) {
        if (GameDef.SystemInclude.serverSettlement) {
            // 本地不再刷新，等待服务器刷新
        } else {
            this.timer += dt;
            if (this.timer >= 60) {
                FacilityManager.s_instance.refreshMaterialStock(this.id);
                this.refreshMaterialCount();
                this.timer -= 60;
            }
        }
    }

    @message(EventName.AkeyGet)
    onClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            const count = GModel.facility.getMaterialStock(this.id);
            if (this.guideNode) this.guideNode.active = false;
            if (count == 0) return;
            GModel.facility.harvestMaterial(this.id).then(res => {
                const worldPos = this.node.convertToWorldSpaceAR(cc.v2());
                ToastHelper.showGoodsReward(res.id, res.count);
                ToastHelper.showObtainEffect(worldPos, res.id, res.count);
            });
        } else {
            if (this.tbl.Type === 0) {
                let count = FacilityManager.s_instance.getMaterialStock(this.id);
                if (this.guideNode) this.guideNode.active = false;
                if (count == 0) return;
                const node: cc.Node = this.node;
                const worldPos = node.convertToWorldSpaceAR(cc.v2());
                FacilityManager.s_instance.harvestMaterial(this.id, worldPos);
                this.refreshMaterialCount();
            } else if (this.tbl.Type === 2) {
                const node: cc.Node = this.node;
                const worldPos = node.convertToWorldSpaceAR(cc.v2());
                let count = FacilityManager.s_instance.getMaterialStock(this.id);
                if (count === 0) return;
                FacilityManager.s_instance.harvestMaterial(this.id, worldPos);
                ToastHelper.showGoodsReward(0, count);
                this.refreshMaterialCount();
            }
        }
    }

    @message(EventName.showGuide)
    showGuide() {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            if (this.tbl.Type === 0) {
                let info = GuidanceManager.s_instance.getGuidance();
                let tbl = GTable.getFacilityTblById(this.id);
                if (info[0] == 4) {
                    if (info.length > 1 && info[1] == tbl.Formula[0]) {
                        if (this.guideNode) this.guideNode.active = true;
                    }
                }
            }
        }
    }
}