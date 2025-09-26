import GetRewardHelper from "../Helper/GetRewardHelper"
import ToastHelper from "../Helper/ToastHelper"

export type ErrorHandler = [number, (data: any) => void]
export const ErrorHandler: {
    [key: string]: ErrorHandler
} = {
    itemDefault: [1001, (data: number[]) => {
        // 默认的物品不足处理方式
        const name = GetRewardHelper.GetItemName(data[0]);
        ToastHelper.showTip(`${name}不足`);
    }]
}