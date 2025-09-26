import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import MineManager, { MineMapRewardType, MineMapType } from "../../../DataManager/MineManager";
import SoundTool from "../../../DataTool/SoundTool";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import MineMapHelper from "../../../Helper/MineMapHelper";
import Loader from "../../../Utils/Loader";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Common/MineBrick')
export default class MineBrick extends BaseComp {

    @property([cc.SpriteFrame])
    BrickImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    BrickSp: cc.Sprite = null;

    @property(cc.Node)
    lifeBar: cc.Node = null;

    @property(cc.ProgressBar)
    lifeProgress: cc.ProgressBar = null;

    @property(cc.Node)
    rewardNode: cc.Node = null;

    @property(cc.Sprite)
    rewardIcon: cc.Sprite = null;

    @property([cc.SpriteFrame])
    rewardImg: cc.SpriteFrame[] = [];

    @property(cc.Node)
    blockNode: cc.Node = null;

    @property(cc.Node)
    animNode: cc.Node = null;

    @property(cc.SpriteFrame)
    questImg: cc.SpriteFrame = null;

    private mapPos: number[];
    private destroying: boolean = false;
    private IconImg: cc.SpriteFrame;

    private reachable = false;

    init(mapPos: number[]) {
        this.mapPos = mapPos;
        this.destroying = false;
        this.IconImg = undefined;
        this.refState(this.mapPos[0], this.mapPos[1], false);
    }

    rowIndexChange() {
        this.mapPos[0] -= 1;
        if (this.mapPos[0] < 0) {
            this.scheduleOnce(() => {
                this.node.destroy();
            }, 5)
        }
    }

    @message(EventName.refMine)
    refState(i: number, j: number, showAnim = true) {
        if (this.mapPos[0] !== i || this.mapPos[1] !== j || this.destroying) return
        const data = MineManager.s_instance.getMineData().currentMap[this.mapPos[0]][this.mapPos[1]];
        if (data.mapType === MineMapType.NULL) {
            Dispatcher.dispatchEvent(EventName.MineBrickBeginRef);
            this.HitDestory();
            return;
        }
        this.BrickSp.spriteFrame = this.BrickImg[data.mapType];
        if (data.mapType === MineMapType.BATTLE) {
            this.rewardNode.active = true;
            const img = this.rewardImg[9];
            this.rewardIcon.spriteFrame = img;
            this.rewardIcon.node.scale = 65 / img.getRect().height;
            this.IconImg = img;
        } else {
            const rewardTbl = GameDataManager.s_instance.getConfigPool().getMineRewardTblById(data.rewardId);
            if (rewardTbl.RewardType === MineMapRewardType.NULL) {
                this.rewardNode.active = false;
            } else {
                this.rewardNode.active = true;
                let img: cc.SpriteFrame;
                if (rewardTbl.RewardType === MineMapRewardType.COIN) {
                    img = this.rewardImg[0];
                } else if (rewardTbl.RewardType === MineMapRewardType.DIAMOND) {
                    img = this.rewardImg[1];
                } else if (rewardTbl.RewardType === MineMapRewardType.POWER) {
                    img = this.rewardImg[2];
                } else if (rewardTbl.RewardType === MineMapRewardType.ITEM) {
                    const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(rewardTbl.RewardId);
                    Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
                        this.rewardIcon.spriteFrame = img;
                        this.rewardIcon.node.scale = 65 / img.getRect().height;
                        this.IconImg = img;
                        if (!this.reachable) {
                            this.rewardIcon.spriteFrame = this.questImg;
                            this.rewardIcon.node.scale = 65 / this.questImg.getRect().height;
                        }
                    });
                } else if (rewardTbl.RewardType === MineMapRewardType.MINE_ITEM) {
                    img = this.rewardImg[rewardTbl.RewardId + 3];
                } else if (rewardTbl.RewardType === MineMapRewardType.VIDEO_COIN) {
                    img = this.rewardImg[6];
                } else if (rewardTbl.RewardType === MineMapRewardType.TROPHY) {
                    img = this.rewardImg[7];
                } else if (rewardTbl.RewardType === MineMapRewardType.VIDEO_EXPSTONE) {
                    img = this.rewardImg[8];
                }

                if (img) {
                    this.rewardIcon.spriteFrame = img;
                    this.rewardIcon.node.scale = 65 / img.getRect().height;
                    this.IconImg = img;
                }
            }
        }

        if (data.mapType === MineMapType.BRICK_3 && data.life < 3) {
            this.lifeBar.active = true;
            this.lifeProgress.progress = data.life / 3;
            if (showAnim) {
                this.animNode.active = true;
                const anim = this.node.getComponent(cc.Animation);
                SoundTool.playEffect(GameDef.SoundMineKnock);
                anim.play("Stone_Break");
                Dispatcher.dispatchEvent(EventName.MineBrickBeginRef);
                anim.on("stop", () => {
                    Dispatcher.dispatchEvent(EventName.MineBrickCompleteRef);
                    this.animNode.active = false
                }, this);
            }
        } else {
            this.lifeBar.active = false;
        }
    }

    onBrickClick() {
        Dispatcher.dispatchEvent(EventName.mineBrickClick, [this.mapPos]);
    }

    @message(EventName.refMineReachable)
    refReachable() {
        if (this.mapPos[0] < 0 || this.destroying) return;
        if (MineMapHelper.s_instance.isReachable(this.mapPos)) {
            // 取消遮罩
            this.reachable = true;
            this.blockNode.active = false;
            if (this.IconImg) {
                this.rewardIcon.spriteFrame = this.IconImg;
                this.rewardIcon.node.scale = 65 / this.IconImg.getRect().height;
            }
        } else {
            // 开启遮罩
            this.reachable = false;
            this.blockNode.active = true;
            this.rewardIcon.spriteFrame = this.questImg;
            this.rewardIcon.node.scale = 65 / this.questImg.getRect().height;
        }
    }

    HitDestory() {
        this.destroying = true;
        this.animNode.active = true;
        this.blockNode.active = false;
        const anim = this.node.getComponent(cc.Animation);
        SoundTool.playEffect(GameDef.SoundMineKnock);
        cc.tween(this.node).to(0.5, { opacity: 0 }).start()
        anim.play("Stone_Break");
        anim.on("stop", () => {
            Dispatcher.dispatchEvent(EventName.MineBrickCompleteRef);
            this.node.destroy()
        }, this);
    }

}
