import EmployeeManager from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/NewEmployee")
export default class NewEmployee extends BaseComp {

    @property(cc.Node)
    dialogNode: cc.Node = null;

    @property(cc.Label)
    dialogLabel: cc.Label = null;

    @property(cc.Node)
    roleNode: cc.Node = null;

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property([cc.Color])
    nameLabelColor: cc.Color[] = [];

    @property(cc.Sprite)
    qualitySp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    qualityImgs: cc.SpriteFrame[] = [];

    private index: number;
    private isLeaving = false;
    private isRunIn = false;

    private loadSpineReady = false;
    private needRunIn = false;
    private needSetIdle = false;

    init(index: number) {
        this.index = index;
        const id = EmployeeManager.s_instance.getNewEmployeeId(index);
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        this.qualitySp.spriteFrame = this.qualityImgs[tbl.Quality];
        Loader.loadEmployeeSpine(tbl.Img, (img: sp.SkeletonData) => {
            this.spine.skeletonData = img;
            if (index === 1) {
                this.roleNode.scaleX = 1.7;
                this.dialogNode.scaleX = -1;
                this.dialogLabel.node.scaleX = -1;
                this.dialogNode.x = -95;
            }
            this.scheduleOnce(() => {
                this.schedule(this.showDialog, 5);
            }, index * 3);
            this.loadSpineReady = true;
            this.checkNeedAction();
            this.nameLabel.string = tbl.Name;
            this.nameLabel.node.color = this.nameLabelColor[tbl.Quality];
        })
    }

    checkNeedAction() {
        if (this.needRunIn) {
            this.runIn();
        }
        if (this.needSetIdle) {
            this.setIdle();
        }
    }

    setIdle() {
        if (this.loadSpineReady) {
            this.spine.animation = "idle";
        } else {
            this.needSetIdle = true;
        }
    }

    runAway() {
        this.spine.animation = "walk"
        let move = -300;
        if (this.index === 1) {
            move = 300;
        }
        if (!this.isLeaving) {
            this.dialogNode.active = false;
            this.roleNode.scaleX = -this.roleNode.scaleX;
            this.isLeaving = true;
            cc.tween(this.node)
                .by(2, { x: move })
                .call(() => { this.node.destroy() })
                .start();
        }
    }

    runIn() {
        if (this.loadSpineReady) {
            this.spine.animation = "walk"
            let move = 300;
            if (!this.isRunIn) {
                this.isRunIn = true;
                if (this.index === 1) {
                    move = -300;
                }
                cc.tween(this.node)
                    .by(2, { x: move })
                    .call(() => {
                        this.spine.animation = "idle";
                    })
                    .start()
            }
        } else {
            this.needRunIn = true;
        }
    }

    showDialog() {
        this.dialogLabel.string = ArrayTool.getRandomElement(MultilingualAllCode.GameDef.newEmployeeDialogueText);
        this.dialogNode.active = true;
        this.scheduleOnce(() => {
            this.dialogNode.active = false;
        }, 2)
    }

    onRoleClick() {
        WindowHelper.s_instance.openWnd("RecruitDetail", null, [this.index]);
    }
}