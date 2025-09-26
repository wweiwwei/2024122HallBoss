
import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp"
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/Employee")
export default class Employee extends BaseComp {

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property(cc.Node)
    dialogueNode: cc.Node = null;

    @property(cc.Label)
    dialogueLabel: cc.Label = null;

    @property(cc.Button)
    clickButton: cc.Button = null;

    private employeeId: number;
    private clickFunc: Function;

    init(id: number, needPlaySpecial = false, setWalk = false) {
        if (this.spine.node.scaleX > 0) {
            this.spine.node.scaleX = -this.spine.node.scaleX;
        }
        this.employeeId = id;
        this.dialogueNode.active = false;
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id) || GameDataManager.s_instance.getConfigPool().getRaceMonsterTblById(id);
        Loader.loadEmployeeSpine(tbl.Img, (img: sp.SkeletonData) => {
            this.spine.skeletonData = img;
            if (needPlaySpecial) {
                this.playSpecialIdle();
            } else if (setWalk) {
                this.setWalk();
            } else {
                this.setIdle();
            }
        })
    }

    disableClick() {
        this.clickButton.enabled = false;
    }

    setIdle() {
        this.spine.animation = "idle";
    }

    setWalk() {
        this.spine.animation = "walk";
    }

    playSpecialIdle() {
        this.spine.animation = "idle_s";
        this.spine.setCompleteListener(() => {
            this.spine.setCompleteListener(null);
            this.spine.animation = "idle";
        })
    }

    showArrangeDialogue() {
        const dialogue = ArrayTool.getRandomElement(MultilingualAllCode.GameDef.arrangeDialogueText);
        this.dialogueNode.active = true;
        this.dialogueLabel.string = dialogue;
        this.scheduleOnce(() => {
            this.dialogueNode.active = false;
        }, 2);
    }

    showExploreDialogue() {
        const dialogue = ArrayTool.getRandomElement(MultilingualAllCode.GameDef.exploreDialogueText);
        this.dialogueNode.active = true;
        this.dialogueLabel.string = dialogue;
        this.scheduleOnce(() => {
            this.dialogueNode.active = false;
            this.setWalk();
        }, 3)
    }

    setClickFunc(clickFunc: Function) {
        this.clickFunc = clickFunc;
    }

    onClick() {
        if (this.clickFunc) {
            this.clickFunc();
        }
    }

    setBlack() {
        this.spine.node.color = cc.Color.BLACK;
    }

    setWhite() {
        this.spine.node.color = cc.Color.WHITE;
    }
}