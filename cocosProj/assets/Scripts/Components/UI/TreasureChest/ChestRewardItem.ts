import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/TreasureChest/ChsetRewardItem')
export default class ChsetRewardItem extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    descriptionLabel: cc.Label = null;

    @property([cc.Color])
    LabelColors: cc.Color[] = [];

    @property(cc.Node) FragIcon: cc.Node = null;

    init(chestId: number, index: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(chestId);

        this.FragIcon.active = false;
        this.iconSp.node.active = false;
        if (tbl.RewardPng[index] == "role_trumpet") {
            this.FragIcon.active = true;
        } else {
            this.iconSp.node.active = true;
            Loader.loadChestImg(tbl.RewardPng[index], (res) => {
                this.iconSp.spriteFrame = res;
            }, null)
        }
        // 通过加装的方式去读取
        this.descriptionLabel.node.color = this.LabelColors[tbl.Quality];
        this.descriptionLabel.string = tbl.RewardText[index];
    }

}
