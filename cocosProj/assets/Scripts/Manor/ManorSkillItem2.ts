import ManorManager from "../../Scripts/DataManager/ManorManager";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { FlowerSkillTbl } from "../../Scripts/tblDataManager/FlowerSkillTbl";
import { PetSkillTbl } from "../../Scripts/tblDataManager/PetSkillTbl";
import Loader from "../../Scripts/Utils/Loader";
import ManorSkillItem from "./ManorSkillItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorSkillItem2 extends cc.Component {

    @property(ManorSkillItem) skillIcon: ManorSkillItem = null;
    @property(cc.Label) skillname: cc.Label = null;
    @property(cc.Label) skillDesc: cc.Label = null;

    init(id: number) {
        this.skillIcon.init("pet", id)
        let tbl = GTable.getPetSkillTblById(id)
        this.skillname.string = tbl.Name
        if (tbl.Description.length === 2) {
            this.skillDesc.string = LanguageTool.paramAppend(tbl.Description[0], [tbl.Description[1]])
        } else {
            this.skillDesc.string = tbl.Description[0]
        }
    }
}
