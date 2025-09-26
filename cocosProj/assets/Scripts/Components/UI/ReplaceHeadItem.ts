import ReplaceHeadWindow from "../../Window/ReplaceHeadWindow";
import GameDataManager from "../../DataManager/GameDataManager";
import PropertyManager from "../../DataManager/PropertyManager";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import Loader from "../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ReplaceHeadItem extends cc.Component {
    @property(cc.Node) chooseNode: cc.Node = null;  // 选择
    @property(cc.Node) unlockNode: cc.Node = null;  // 解锁
    @property(cc.Sprite) iconSp: cc.Sprite = null; // 头像

    private replace: ReplaceHeadWindow = null;
    public id: number = 0;
    init(id: number, replace: ReplaceHeadWindow) {
        this.replace = replace;
        this.id = id;
        const tbl: EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        });

        if (PropertyManager.s_instance.get("PersonalData").headArr.indexOf(id) != -1) {
            this.unlockFun(false);
        } else {
            this.unlockFun(true);
        }

    }

    // 是否解锁
    unlockFun(isUnlock: boolean) {
        this.unlockNode.active = isUnlock;
    }

    // 选择方法
    chooseFun(isChoose: boolean) {
        this.chooseNode.active = isChoose;
    }

    chooseHandle() {
        this.replace.clickHead(this.id, this);
    }

}
