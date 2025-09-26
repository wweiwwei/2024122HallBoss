export abstract class BaseSDK {
  /** 是否浏览器测试环境 */
  isBrowserTest: boolean = false;
  /** 当前sdk渠道，不可为空 */
  sdkChannel: string = "";
  /** sdk账号唯一id，不可为空 */
  sdkUid: string = "";
  /** sdk额外标识，备用，可以为空 */
  sdkExtra: string = "";
  /** 货币编号 */
  abstract currencyCode: CurrencyCode;
  /** 包名 */
  abstract getPackageName(): string;
  /** sdk登录，初始化sdkChannel，sdkUid，sdkExtra */
  abstract sdkLogin(): Promise<void>;
  /** 展示视频，传入视频点信息用于打点 */
  abstract showVideo(videoType: string): Promise<void>;
  /** 充值 */
  abstract charge(sku: string): Promise<void>;

  abstract onEvent(event: string, params: any): void;

  /** short-短震动 long-长震动 */
  vibrate(length: string) { }
  /** 粘贴板 */
  setClipData(str: string) { }
  chargeConfirm(tip: boolean) { }
  RewardVedioSuccessCallback() { }
  RewardVedioFailCallback() { }
  loginCallBack() { }
}

export type CurrencyCode = "CNY" | "USD";
