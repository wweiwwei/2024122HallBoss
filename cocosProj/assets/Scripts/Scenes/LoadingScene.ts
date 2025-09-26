import WindowName from "../Window/WindowName";
import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import SDKManager, { PLATFORM } from "../DataManager/SDKManager";
import SaveDataHelper from "../Helper/SaveData/SaveDataHelper";
import WindowHelper from "../Helper/WindowHelper";
import VersionControl from "../HotUpdate/VersionControl";
import { TableIndex } from "../TableIndex/GIndex";
import Global from "../Utils/Global";
import SdkShared from "../SdkWrapper/shared/SdkShared";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import EventName from "../Config/EventName";

const { ccclass, property, menu } = cc._decorator;
declare global {
  const LoadingScene: LoadingScene;
}
@ccclass
@menu("Scene/LoadingScene")
export default class LoadingScene extends cc.Component {
  @property(cc.Label)
  loadingText: cc.Label = null;

  @property(cc.ProgressBar)
  progressBar: cc.ProgressBar = null;

  @property(cc.Label)
  versionLabel: cc.Label = null;

  @property(cc.Node)
  openOppoNodes: cc.Node[] = [];

  @property(cc.SpriteFrame)
  bgSf: cc.SpriteFrame[] = [];

  @property(cc.Sprite)
  bgSp: cc.Sprite = null;

  @property(cc.SpriteFrame)
  logoSf: cc.SpriteFrame[] = [];

  @property(cc.Sprite)
  logoSp: cc.Sprite = null;

  @property(cc.Node) // 由于一开始是黑屏 所以全部文字都隐藏
  closeToOpenNodes: cc.Node[] = [];

  @property(cc.Label) gameCertificationLabel: cc.Label = null; // 游戏资质

  @property(cc.Node) animNodes: cc.Node[] = [];


  public version: string = "";
  public isHotUpdate: boolean = false;
  public stopLoading: boolean = false; // 停止进入主场景


  hotUpdateInit() {
    HotUpdate.HotInit(); // 初始化热更脚本
    if (GameDef.serverConfig.forceRemoveUpdateCache && cc.sys.localStorage.getItem("forceHotUpdateRemoveMark") !== GameDef.serverConfig.forceRemoveMark) {
      HotUpdate.removeHoupdateStorage()
      cc.sys.localStorage.setItem("forceHotUpdateRemoveMark", GameDef.serverConfig.forceRemoveMark)
      cc.game.restart()
      return
    }
  }

  initChannel() {
    return new Promise<void>((resolve, reject) => {
      Global.s_instance.loadingLog.push("【渠道信息初始化】获取渠道配置")
      SDKManager.s_instance.setChannel(() => {
        resolve();
        Global.s_instance.loadingLog.push("【渠道信息初始化】获取到了渠道配置")

      })
    })
  }

  initVersion() {
    return new Promise<void>((resolve, reject) => {
      Global.s_instance.loadingLog.push("【版本信息初始化】获取版本信息")
      VersionControl.s_instance.init(() => {
        resolve();
        Global.s_instance.loadingLog.push("【版本信息初始化】获取版本信息成功")
      });
    })
  }

  showLoadingBg() {
    let _loadingData = null;
    if (SDKManager.s_instance.getChannel().loadingData) {
      _loadingData = JSON.parse(SDKManager.s_instance.getChannel().loadingData);
    }
    if (_loadingData) {
      if (!_loadingData.isShowAnim) {
        this.animNodes.forEach(m => { m.active = false })
        this.sdkLogin();
      } else {
        if (cc.sys.localStorage.getItem("stopLoadingAnim") && !JSON.parse(cc.sys.localStorage.getItem("stopLoadingAnim"))) {
          this.animNodes.forEach(m => { m.active = true })
          this.node.getComponent(cc.Animation).play();
        } else {
          this.animNodes.forEach(m => { m.active = false })
          this.sdkLogin();
        }
      }
      this.bgSp.spriteFrame = this.bgSf[_loadingData.logoAndBgSf];
      this.logoSp.spriteFrame = this.logoSf[_loadingData.logoAndBgSf];
      this.logoSp.node.active = _loadingData.isShowIcon; // 是否展示Icon
      this.gameCertificationLabel.string = _loadingData.qualification;
      this.gameCertificationLabel.node.active = this.gameCertificationLabel.string.length > 0; // 是否展示游戏资质
    } else {
      if (cc.sys.localStorage.getItem("stopLoadingAnim") && !JSON.parse(cc.sys.localStorage.getItem("stopLoadingAnim"))) {
        this.animNodes.forEach(m => { m.active = true })
        this.node.getComponent(cc.Animation).play();
      } else {
        this.animNodes.forEach(m => { m.active = false })
        this.sdkLogin();
      }
      this.bgSp.spriteFrame = this.bgSf[0];
      this.logoSp.spriteFrame = this.logoSf[0];
      this.logoSp.node.active = true; // 是否展示Icon
      this.gameCertificationLabel.node.active = false; // 是否展示游戏资质
      this.gameCertificationLabel.string = "";
    }

    this.versionLabel.string = "r_V" + GameDef.remoteVersion;
  }

  async onLoad() {
    cc.assetManager.downloader.maxConcurrency = 3;
    cc.assetManager.downloader.maxRequestsPerFrame = 1;

    window["LoadingScene"] = this;
    if (GameDef.isBrowserTest || GameDef.Debug.GM || GameDef.SystemInclude.serverCode === "test") SdkShared.registerLogWindow();
    Global.s_instance.loadingLog.push("【基础配置初始化】获取基础配置")
    await NetworkManager.getServerConfig()
    Global.s_instance.loadingLog.push("【基础配置初始化】获取基础配置成功")
    if (cc.sys.isNative) this.hotUpdateInit()
    await this.initChannel()
    await this.initVersion();
    this.closeToOpenNodes.forEach((m, i) => {
      m.active = true;
      if ((GameDef.SystemInclude.serverCode == "loongcheer" && (i == 2 || i == 4))) {
        m.active = false;
      }
    });

    Global.s_instance.loadingLog.push("【账号信息初始化】获取账号信息")
    if (GSDK) {
      console.log("GSDK sdkLogin");
      HotUpdate.checkUpdate();
      GSDK.sdkLogin().then((res) => {
        this.login();
        this.showLoadingBg();
      });
      return;
    } else {
      console.log("GSDK is null");
    }
    this.showLoadingBg();
    if (GameDef.SystemInclude.serverCode == "loongcheer") {
      this.closeToOpenNodes[2].active = false;
      this.closeToOpenNodes[4].active = false;
    }

    SDKManager.s_instance.init();
  }

  start() {

  }

  startLoading() {
    if (cc.sys.isNative) {
      if (cc.sys.os == cc.sys.OS_ANDROID) {
        SDKManager.s_instance.QuickSdkLogin();
      }
      //  else if (cc.sys.os == cc.sys.OS_IOS) {
      //   IOSSDKMananger.Login();
      // }
    } else if (cc.sys.platform == cc.sys.WECHAT_GAME || cc.sys.platform == cc.sys.BYTEDANCE_GAME) {
      SDKManager.s_instance.LoginInform();
    }
  }

  sdkLogin() {
    if (GSDK) return
    if (!GameDef.isBrowserTest && !GameDef.SystemInclude.isRelease) {
      HotUpdate.checkUpdate();
    } else if (cc.sys.isNative && (cc.sys.os == cc.sys.OS_ANDROID || cc.sys.os == cc.sys.OS_IOS)) {
      if (cc.sys.os == cc.sys.OS_IOS) {
        HotUpdate.checkUpdate(); // 检测热更
      } else {
        if (SDKManager.s_instance.getChannel().channel == 7) {
          // 蓝色包部分 如果有权限 会自动走热更(可以请用了)
          if (!JSON.parse(cc.sys.localStorage.getItem("PrivacyWindow"))) {
            WindowHelper.s_instance.openWnd("PrivacyWindow");
          } else {
            SDKManager.s_instance.InitPermission();
          }
        } else if (SDKManager.s_instance.getChannel().channel == 8 || SDKManager.s_instance.getChannel().channel == 10) {
          SDKManager.s_instance.QuickSdkLogin();
        } else {
          HotUpdate.checkUpdate(); // 检测热更
        }
      }
    } else {
      // 微信小游戲直接走
      this.startLoading();
    }
  }

  login() {
    Global.s_instance.loadingLog.push("【账号信息初始化】获取账号信息成功")
    Global.s_instance.loadingLog.push("【登录游戏】登录游戏")
    if (window["LoadingScene"]) {
      console.log("开始游戏");
      if (SDKManager.s_instance.qkUid.length <= 0 || SDKManager.s_instance.qkChannel.length <= 0) return;
      this.loadingText.string = MultilingualAllCode.GameDef.NetworkConnectTips;
      if (GameDef.SystemInclude.serverSettlement) {
        GServer.login().then(() => {
          Global.s_instance.loadingLog.push("【登录游戏】登录游戏成功")
          this.loadingText.string = MultilingualAllCode.GameDef.LoadingTips;
          this.updateProgress();
        })
      } else {
        SaveDataHelper.s_instance.login().then((user) => {
          this.loadingText.string = MultilingualAllCode.GameDef.LoadingTips;
          this.versionLabel.string = this.versionLabel.string + "  " + user.id;
          console.log("开始加载")
          this.updateProgress();
        })
      }
    }
  }


  updateProgress() {
    Global.s_instance.loadingLog.push("【游戏配置加载】加载游戏数据")
    const beginStamp = Date.now();
    if (Global.s_instance.serverData.newUser) SDKManager.s_instance.onEvent("loadResource2", { progress: "0", time: "0-" + (Date.now() - beginStamp).toString() })
    GameDataManager.s_instance.getConfigPool().startLoadTbl(this.onProgress.bind(this)).then(() => {
      if (Global.s_instance.serverData.newUser) SDKManager.s_instance.onEvent("loadResource2", { progress: "25", time: "25-" + (Date.now() - beginStamp).toString() })
      window["GIndex"] = new TableIndex();
      if (GameDef.SystemInclude.serverSettlement) {

      } else {
        GameDataManager.s_instance.initData();
      }
      if (GameDef.isBrowserTest) {
        // Test.jumpManor()
        cc.director.loadScene(WindowName.MainWindow);
        // // WindowHelper.s_instance.openWnd("Combine2Window")
        // WindowHelper.s_instance.openWnd("Combine1Window")
        // WindowHelper.s_instance.openWnd("EmployeeWindow")
        // WindowHelper.s_instance.openWnd("AngleWindow")
        return;
      }

      if (Global.s_instance.serverData.newUser) {
        if (SDKManager.s_instance._platform == PLATFORM.WANXIN_WECHAT && HandsomeMiniGameSDK.channelSDK) {
          HandsomeMiniGameSDK.channelSDK.RoleInfo(1);
          HandsomeMiniGameSDK.channelSDK.RoleInfo(2);
        } if (SDKManager.s_instance._platform == PLATFORM.SNK_WECHAT && HandsomeMiniGameSDK.channelSDK) {
          // 用户信息上报创建角色、选择区服（只上报一次）
          HandsomeMiniGameSDK.channelSDK.uploadInfo(2);
          HandsomeMiniGameSDK.channelSDK.uploadInfo(3);
        }
        YouYiAndroidSDK.creating_enter_Level_Role("creatingRole");
      } else {
        YouYiAndroidSDK.creating_enter_Level_Role("LoginRole");
        if (SDKManager.s_instance._platform == PLATFORM.WANXIN_WECHAT && HandsomeMiniGameSDK.channelSDK) {
          HandsomeMiniGameSDK.channelSDK.RoleInfo(3);
        }
      }

      GAssets.loadDir("resources/" + GameDef.SoundDir, () => {
        if (Global.s_instance.serverData.newUser) SDKManager.s_instance.onEvent("loadResource2", { progress: "50", time: "50-" + (Date.now() - beginStamp).toString() })
        GAssets.preloadScene("resources/Scene/" + WindowName.MainWindow, (progress, total) => {
          this.onProgress((2 + progress / total) / 4);
        }, () => {
          if (Global.s_instance.serverData.newUser) SDKManager.s_instance.onEvent("loadResource2", { progress: "75", time: "75-" + (Date.now() - beginStamp).toString() })
          cc.resources.preloadDir(GameDef.FacilityPrefabDirOrigin, (progress, total) => {
            this.onProgress((3 + progress / total) / 4);
          }, () => {
            // 进度条加载完 切没有调用到注销接口
            if (Global.s_instance.serverData.newUser) SDKManager.s_instance.onEvent("loadResource2", { progress: "100", time: "100-" + (Date.now() - beginStamp).toString() })
            if (
              this.progressBar.progress >= 1 &&
              !SDKManager.s_instance.stopProgress
            ) {
              if (cc.sys.localStorage.getItem("marsdkUid") && !JSON.parse(cc.sys.localStorage.getItem("marsdkUid"))) {
                cc.sys.localStorage.removeItem("marsdkUid");
              }
              if (this.stopLoading) return;
              GAssets.loadScene("resources/Scene/" + WindowName.MainWindow);
              Dispatcher.dispatchEvent(EventName.loadingToMainScene);
            }
          });
        })
      })
    });
  }

  onProgress(percent: number) {
    if (percent > 1) percent = 1;
    this.progressBar.progress = percent;
    this.loadingText.string = `${MultilingualAllCode.GameDef.LoadingTips}${Math.floor(percent * 100)}%`;
  }

  Hot_onProgress(percent: number) {
    if (percent > 1) percent = 1;
    this.progressBar.progress = percent;
    this.loadingText.string = `${MultilingualAllCode.GameDef.HotUpdateTips}${Math.round(percent * 100)}%`;
  }

  load_user_data(percent: number) {
    if (percent > 1) percent = 1;
    this.progressBar.progress = percent;
    this.loadingText.string = `${"gkey_5889"}${Math.round(percent * 100)}%`;
  }

  load_table_data(percent: number) {
    if (percent > 1) percent = 1;
    this.progressBar.progress = percent;
    this.loadingText.string = `${"gkey_5889"}${Math.round(percent * 100)}%`;
  }
  // 打开适龄页面
  openAgeAppropriateTips() {
    WindowHelper.s_instance.openWnd("AgeAppropriateWindow", null, []);
  }
}
