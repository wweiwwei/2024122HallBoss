import { CardInfo } from "../DataManager/CardPoolManager"
import WindowHelper from "../Helper/WindowHelper"

export class CardPoolModel {

    private cards: CardInfo[]
    private get info() { return GServer.cache.cardPoolInfo }

    isShowRecruitActivity() { return this.info.activityCode != -1 }
    getSingleDrawType(): SingleDrawType { return this.info.singleType }
    getGuaranteeTotal() { return this.info.guarantee }
    getDailyDrawCardCount() { return this.info.dailyTotal }

    drawCard(count: number) {
        GServer.request("drawCard", { count }).then(res => {
            this.cards = res;
            WindowHelper.s_instance.openWnd("OpenRewardAnimation");
        })
    }

    getCurrentDrawCardData() { return this.cards }
}

export enum SingleDrawType {
    Free = 0,
    Half = 1,
    Normal = 2
}