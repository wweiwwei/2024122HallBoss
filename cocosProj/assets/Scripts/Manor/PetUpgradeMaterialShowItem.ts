import { Item } from "../../Scripts/Entity/Item";
import { PetTbl } from "../../Scripts/tblDataManager/PetTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Loader from "../../Scripts/Utils/Loader";


const { ccclass, property } = cc._decorator;

@ccclass
export default class PetUpgradeMaterialShowItem extends cc.Component {

    @property([cc.Node]) stars: cc.Node[] = [];
    @property(cc.Sprite) frameSp: cc.Sprite = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) petStarLevel: cc.Label = null;

    fixIdInit(code: number, star: number) {
        const id = (ArrayTool.ObjectToArray(GTable.getAllPetTbl()) as PetTbl[]).find(t => t.rankUpCode === code).id
        const tbl = GTable.getPetTblById(id)
        Loader.loadRes("Manor/Textures/Icon/animal/" + tbl.Img, cc.SpriteFrame, (res) => {
            this.iconSp.spriteFrame = res;
        })
        this.frameSp.spriteFrame = GlobalResource.getPetFrameByQuality(Item.getQuality(id));
        this.petStarLevel.node.active = star !== 0
        this.petStarLevel.string = `+${star}`
        this.stars.forEach((node, index) => {
            node.active = false
        })
    }

    qualityInit(quality: number, star: number) {
        this.petStarLevel.node.active = star !== 0
        this.petStarLevel.string = `+${star}`
        this.stars.forEach((node, index) => {
            node.active = false
        })
        this.frameSp.spriteFrame = GlobalResource.getPetFrameByQuality(quality - 1);
    }



}
