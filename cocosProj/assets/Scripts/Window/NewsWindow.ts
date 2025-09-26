import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import NewsManager, { NewsData } from "../../Scripts/DataManager/NewsManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import DateTool from "../../Scripts/Utils/DateTool";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu("Window/NewsWindow")
export default class NewsWindow extends BaseWindow {

    @property(cc.Label)
    DescriptionLabel:cc.Label = null;

    @property(cc.Label)
    TimeLabel:cc.Label = null;

    private newsData:NewsData;

    onShown(args?: any[]) {
        this.refNews();
    }

    onHide() {

    }

    refNews(){
        const data = NewsManager.s_instance.getNewsData();
        this.newsData = data;
        const tbl = GameDataManager.s_instance.getConfigPool().getNewsTblById(data.newsId);
        const desTxt = tbl.Description;
        const textLength = desTxt.length;
        cc.tween(this.TimeLabel.node).by(1,{x:0},{progress:(start, end, current, ratio)=>{
            this.DescriptionLabel.string = desTxt.slice(0,Math.floor(textLength*ratio));
            return current;
        }}).start();
        let remianTime = NewsManager.s_instance.getNewsRemainTime();
        const str = DateTool.formatMillisecondTohhmmss(remianTime);
        this.TimeLabel.string = str;
        this.setTimeRefresh();
    }

    setTimeRefresh(){
        let remianTime = NewsManager.s_instance.getNewsRemainTime();
        const cb = ()=>{
            remianTime -= 1000;
            if(remianTime<0){
                this.unschedule(cb);
                this.refNews();
                return;
            }
            const str = DateTool.formatMillisecondTohhmmss(remianTime);
            this.TimeLabel.string = str;
        }
        this.schedule(cb,1);
    }

}
