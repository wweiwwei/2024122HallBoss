import { ManorWareHouseEnum, ManorStateEnum } from "../../Scripts/aaa/GEnum";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class Plante_Spine extends cc.Component {
    @property(sp.Skeleton) spine: sp.Skeleton = null;

    private skinName: string = "";
    private WareHouseenum: ManorWareHouseEnum = ManorWareHouseEnum.NULL;
    private Stateenum: ManorStateEnum = null;
    private isAnimal: boolean = false;
    setSpine(id, Stateenum: ManorStateEnum) {
        let tbl = ManorManager.s_instance.getTblById(id);
        this.WareHouseenum = ManorManager.s_instance.getIdByManorWareHouseEnum(id);
        if (Stateenum && this.Stateenum == Stateenum) return;
        this.Stateenum = Stateenum;
        // console.log("id:", id);
        // console.log("Stateenum:", Stateenum);
        this.loadNewSpine(() => {
            this.skinName = tbl.Spine + "_";
            switch (Stateenum) {
                case ManorStateEnum.SEED:
                    // 种子 幼崽
                    this.skinName += "Zhongzi";
                    break;
                case ManorStateEnum.YOUNG:
                    // 幼苗     
                    this.skinName += "Seedling";
                    break;
                case ManorStateEnum.GORWTH:
                    // 成长期
                    this.skinName += "SemiMature";
                    break;
                case ManorStateEnum.GROWN:
                    // 成熟期
                    this.skinName += "Mature";
                    break;
            }
            console.log("skinName:", this.skinName);

            this.spine.setSkin(this.skinName);
            this.playAnim("idle");
        });

    }
    setSpineEx(id, Stateenum: ManorStateEnum) {
        let tbl = ManorManager.s_instance.getTblById(id);
        this.WareHouseenum = ManorManager.s_instance.getIdByManorWareHouseEnum(id);
        this.Stateenum = Stateenum;
        // console.log("id:", id);
        // console.log("Stateenum:", Stateenum);
        this.loadNewSpine(() => {
            this.skinName = tbl.Spine + "_";
            switch (Stateenum) {
                case ManorStateEnum.SEED:
                    // 种子 幼崽
                    this.skinName += "Zhongzi";
                    break;
                case ManorStateEnum.YOUNG:
                    // 幼苗     
                    this.skinName += "Seedling";
                    break;
                case ManorStateEnum.GORWTH:
                    // 成长期
                    this.skinName += "SemiMature";
                    break;
                case ManorStateEnum.GROWN:
                    // 成熟期
                    this.skinName += "Mature";
                    break;
            }
            console.log("skinName:", this.skinName);

            this.spine.setSkin(this.skinName);
            this.playAnim("idle");
        });

    }
    /**
     * 播放动画
     */
    playAnim(playingName: string = "idle", isTouch: boolean = false) {
        this.spine.clearTracks();
        if (isTouch) {
            this.spine.setAnimation(0, playingName, false);
            this.spine.addAnimation(0, "idle", true);
        } else {
            if (this.isAnimal) {
                this.spine.setAnimation(0, "idle", true);
            } else {
                this.spine.setAnimation(0, playingName, true);
            }
        }
    }

    // 加载spine
    loadNewSpine(cb) {
        if ([ManorWareHouseEnum.SEED, ManorWareHouseEnum.SEEDLINGS, ManorWareHouseEnum.FLOWERS].includes(this.WareHouseenum)) {
            this.isAnimal = false;
            // 花
            Loader.loadRes("Manor/Spine/Plante", sp.SkeletonData, (res) => {
                this.spine.skeletonData = res;
                cb();
            })
        } else if ([ManorWareHouseEnum.PETEGGS, ManorWareHouseEnum.YOUNG, ManorWareHouseEnum.MATUREPETS].includes(this.WareHouseenum)) {
            this.isAnimal = true;
            // 宠物
            Loader.loadRes("Manor/Spine/Animal", sp.SkeletonData, (res) => {
                this.spine.skeletonData = res;
                cb();
            })
        }
    }

}
