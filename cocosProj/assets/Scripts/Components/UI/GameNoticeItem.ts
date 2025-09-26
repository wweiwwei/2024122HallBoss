import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GameNoticeItem extends BaseComp {
    @property(cc.Label)
    titleLbl: cc.Label = null;

    @property(cc.Label)
    contentLbl: cc.Label = null;

    init(data: { title: string, content: string }) {
        this.titleLbl.string = data.title;
        this.contentLbl.string = data.content;
    }

}
