import ASCAd from "../AndroidSDK/ASCAd";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import SDKManager from "../DataManager/SDKManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import WindowHelper from "../Helper/WindowHelper";
import VersionControl from "./VersionControl";

const { ccclass, property } = cc._decorator;
declare global {
  const HotUpdate: HotUpdate;
}
@ccclass
export default class HotUpdate extends cc.Component {
  /**显示更新信息 */
  // @property(cc.Label)
  // label: cc.Label = null;
  // /**当前版本信息 */
  // @property(cc.Label)
  // versionStr: cc.Label = null;
  /**远程版本资源缓存路径 */
  storagePath: string = "";
  /**资源管理 */
  // am: jsb.AssetsManager = null;
  am: jsb.AssetsManager = null;
  /**更新状态 */
  updating: boolean = false;
  /**版本资源信息文件 project*/
  @property(cc.Asset)
  mainifestUrl: any = null;
  /**远程版本 */
  private remoteVersion: string = "";
  /**热更后的搜索路径 */
  private HotUpdateSearchPaths: string = "HotUpdateSearchPaths";
  /**远程资源缓存路径 */
  private remotePath: string = "remotePath";
  private curVersion: string = "curVersion";

  onLoad() {
    window["HotUpdate"] = this;
  }

  HotInit() {
    if (!cc.sys.isNative) return;
    // if (cc.sys.os == cc.sys.OS_ANDROID) {
    this.storagePath = this.getRootPath();
    console.log("远程版本缓存路径 : " + this.storagePath);
    this.am = new jsb.AssetsManager(
      "",
      this.storagePath,
      this.versionCompareHanle
    );
    this.am.setVerifyCallback(this.setVerifycb.bind(this));

    // @ts-ignore
    this.am.setMaxConcurrentTask(2);
    // }
  }

  onDestroy() {
    if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
      this.am.setEventCallback(null);
      this.am = null;
    }
  }

  setVerifycb(path, asset) {
    if (!cc.sys.isNative) return;
    let compressed = asset.compressed;
    let expectedMD5 = asset.md5;
    let relativePath = asset.path;
    let size = asset.size;
    console.log("assetPath", path);
    console.log("assetSize:", size);
    if (compressed) {
      console.log("检查压缩 : " + relativePath);
      return true;
    } else {
      console.log("检查压缩 : " + relativePath + " (" + expectedMD5 + ")");
      return true;
    }
  }

  /**比较版本 版本不同则更新*/
  versionCompareHanle(versionA: string, versionB: string) {
    if (!cc.sys.isNative) return;
    const current = GameDef.remoteVersion;
    const remote = VersionControl.s_instance.getGameResVersion();
    console.log(`当前版本 :  ${current} , 远程版本 : ${remote}`);
    if (current !== remote) return -1;
    return 0;
  }

  checkUpdate() {
    if (!cc.sys.isNative) return;
    if (this.updating) {
      return;
    }
    console.log("checkUpdate原包版本信息url:", this.mainifestUrl.nativeUrl);
    console.log("检查是否需要热更");
    this.loadCustomManifest();
    const localManifest = this.am.getLocalManifest();
    console.log("localManifest");
    console.log(JSON.stringify(localManifest));
    if (!localManifest || !localManifest.isLoaded()) {
      console.log("加载本地manifest文件失败");
      return;
    }
    this.am.setEventCallback(this.checkCb.bind(this));
    this.am.checkUpdate();
    this.updating = true;
  }

  checkCb(event) {
    if (!cc.sys.isNative) return;
    console.log("checkUpdateCode: " + event.getEventCode());
    let isUp_to_Date = false;
    let data = cc.sys.localStorage.getItem("marsdkUid");
    switch (event.getEventCode()) {
      case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
        console.log("没有本地manifest文件，跳过热更.");
        break;
      case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
      case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
        console.log("下载远程manifest文件失败，跳过热更.");
        break;
      case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
        console.log("已经更新到远程最新版本.");
        cc.sys.localStorage.setItem("stopLoadingAnim", false);
        break;
      case jsb.EventAssetsManager.NEW_VERSION_FOUND:
        console.log("发现新版本，请尝试热更");
        cc.sys.localStorage.setItem("stopLoadingAnim", true);
        isUp_to_Date = true;
        break;
      default:
        console.log("defaultCheckCb: " + event.getEventCode());
        return;
    }
    this.am.setEventCallback(null);
    this.updating = false;
    if (isUp_to_Date) {
      this.hotUpdate();
    } else {
      if (data) {
        if (SDKManager.s_instance.getChannel().channel == 8 || SDKManager.s_instance.getChannel().channel == 10) {
          SDKManager.s_instance.LoginInform(
            "m" + ASCAd.getInstance().getChannelId(),
            // SDKManager.s_instance.getChannel().channel != 9 ? "m" + ASCAd.getInstance().getChannelId() : "mIos",
            JSON.parse(data).userId,
            "marSDK"
          );
          cc.sys.localStorage.removeItem("marsdkUid");
          return;
        }
      }
      if (LoadingScene) LoadingScene.startLoading();
    }
  }

  loadCustomManifest() {
    this._modifyAppLoadUrlForManifestFile(
      VersionControl.s_instance.getGameResHotUpdateUrl(),
      this.mainifestUrl.nativeUrl
    );
    if (this.am.getState() === jsb.AssetsManager.State.UNINITED) {
      console.log("初始化localmanifest");
      const manifest = JSON.parse(this.mainifestUrl["_$nativeAsset"]);
      console.log(this.mainifestUrl["_$nativeAsset"]);
      manifest["remoteManifestUrl"] =
        VersionControl.s_instance.getGameResHotUpdateUrl() + "project.manifest";
      manifest["packageUrl"] =
        VersionControl.s_instance.getGameResHotUpdateUrl();
      manifest["remoteVersionUrl"] =
        VersionControl.s_instance.getGameResHotUpdateUrl() + "version.manifest";
      this.am.loadLocalManifest(
        new jsb.Manifest(JSON.stringify(manifest), this.storagePath),
        this.storagePath
      );
      console.log(JSON.stringify(manifest));
    } else {
      console.log("localmanifest已初始化");
    }
  }

  hotUpdate() {
    if (!cc.sys.isNative) return;
    console.log("hotUpdate:");
    if (this.am && !this.updating) {
      this.am.setEventCallback(this.updateCb.bind(this));
      this.loadCustomManifest();
      this.am.update();

      this.updating = true;

      if (LoadingScene) LoadingScene.stopLoading = true;
    }
  }

  updateCb(event) {
    if (!cc.sys.isNative) return;
    console.log("热更回调");
    var needRestart = false;
    var failed = false;
    let mm = event.getMessage();
    if (mm) {
      console.log("Updated file: " + mm);
    }
    console.log("当前下载文件数", event.getEventCode());
    switch (event.getEventCode()) {
      case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
        console.log("updateCb:没有本地manifest文件，跳过热更.");
        failed = true;
        break;
      case jsb.EventAssetsManager.UPDATE_PROGRESSION:
        let percent = Number(event.getPercent());
        console.log("updateCb:下载进度:", percent);
        console.log("updateCb:下载进度百分比:", percent);
        console.log("updateCb:当前下载文件数:", event.getDownloadedFiles());
        console.log("updateCb:总文件数:", event.getTotalFiles());
        if (LoadingScene) LoadingScene.Hot_onProgress(Number(event.getPercent()));
        var msg = event.getMessage();
        if (msg) {
          console.log("updateCb更新的文件：: " + msg);
        }
        break;
      case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
      case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
        console.log("updateCb下载远程manifest文件失败，跳过热更.");
        failed = true;
        break;
      case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
        console.log("updateCb已经更新到远程最新版本.");
        failed = true;
        break;
      case jsb.EventAssetsManager.UPDATE_FINISHED:
        console.log("updateCb更新完成，即将重启游戏. " + event.getMessage());
        needRestart = true;
        break;
      case jsb.EventAssetsManager.UPDATE_FAILED:
        console.log("updateCb更新失败. " + event.getMessage());
        this.updating = false;
        WindowHelper.s_instance.openWnd(
          "Message",
          () => {
            cc.game.end();
          },
          [MultilingualAllCode.GameDef.ErrorTips_0]
        );
        break;
      case jsb.EventAssetsManager.ERROR_UPDATING:
        console.log(
          "Asset 更新错误: " + event.getAssetId() + ", " + event.getMessage()
        );
        WindowHelper.s_instance.openWnd(
          "Message",
          () => {
            cc.game.end();
          },
          [MultilingualAllCode.GameDef.ErrorTips_0]
        );
        break;
      case jsb.EventAssetsManager.ERROR_DECOMPRESS:
        console.log(event.getMessage());
        WindowHelper.s_instance.openWnd(
          "Message",
          () => {
            cc.game.end();
          },
          [MultilingualAllCode.GameDef.ErrorTips_0]
        );
        break;
      default:
        break;
    }

    if (failed) {
      this.updating = false;
    }
    /**重启游戏，并把缓存资源路径前置到搜索路径 */
    if (needRestart) {
      this.remoteVersion = this.getRemoteVersion();
      console.log("remoteversion:", this.remoteVersion);
      this.am.setEventCallback(null);
      let searchPaths = jsb.fileUtils.getSearchPaths();
      let newPaths = this.am.getLocalManifest().getSearchPaths();
      Array.prototype.unshift(searchPaths, newPaths);
      cc.sys.localStorage.setItem(
        this.HotUpdateSearchPaths,
        JSON.stringify(searchPaths)
      );
      jsb.fileUtils.setSearchPaths(searchPaths);
      cc.sys.localStorage.setItem(this.curVersion, this.remoteVersion);
      setTimeout(() => {
        cc.game.restart();
      }, 500);
    }
  }

  getRemoteVersion() {
    if (!cc.sys.isNative) return;
    let storagePath = this.getRootPath();
    console.log("有下载的manifest文件", storagePath);
    let loadManifest = jsb.fileUtils.getStringFromFile(
      storagePath + "/project.manifest"
    );
    let manifestObject = JSON.parse(loadManifest);
    return manifestObject.version;
  }

  /**获取缓存路径 */
  getRootPath() {
    if (!cc.sys.isNative) return;
    return (
      (jsb.fileUtils ? jsb.fileUtils.getWritablePath() : "/") + this.remotePath
    );
  }

  removeHoupdateStorage() {
    let rootpath = this.getRootPath();
    //删掉之前大版本的缓存路径
    jsb.fileUtils.removeDirectory(rootpath);
  }

  /**
   * 获取版本号
   * 如果已存有版本号则直接返回，如果没有则在本地manifest文件中取版本号；
   */
  // getCurVesion() {
  //     if (!cc.sys.isNative) return;
  //     let curversion = cc.sys.localStorage.getItem(this.curVersion);
  //     console.log("curversion", curversion)
  //     if (curversion) return curversion
  //     let storagePath = this.getRootPath();
  //     storagePath = this.mainifestUrl.nativeUrl;
  //     if (storagePath) {
  //         let loadManifest = jsb.fileUtils.getStringFromFile(storagePath);
  //         let manifestObject = JSON.parse(loadManifest);
  //         curversion = manifestObject.version;
  //         console.log("当前版本号origin：", curversion)
  //     }
  //     return curversion;
  // }

  /**获取远程动态 url和版本号 ，版本号相同，直接进入游戏，否则重新设置project.manifest地址数据 然后更新 */
  // configUpdate() {
  // cc.sys.localStorage.removeItem("curVersion")
  // let curVersion = this.getCurVesion();
  // let remoteVersion = GameDef.remoteVersion;
  // // 大版本号
  // // curVersion第一个数字为主版本号，如果大版本大于本地版本则重新下载包（大版本更新部分）
  // let curMainId = 0
  // let bigVersion = 0
  // if (curMainId > bigVersion) {
  //     let rootpath = this.getRootPath();
  //     //删掉之前大版本的缓存路径
  //     jsb.fileUtils.removeDirectory(rootpath);
  //     //清除缓存的版本号 和 版本路径
  //     cc.sys.localStorage.removeItem("curversion");
  //     // let packageUrl = "apk/api地址";
  //     // cc.sys.openURL(packageUrl);
  //     return;
  // }
  // //下面是 资源的更新检查（小版本更新部分）
  // let needcheck = this.versionCompareHanle(curVersion, remoteVersion);
  // // 本地版本和远程版本 相同直接跳转登陆, 这里 加判断是为了 防止每次都下载 manifest文件
  // if (needcheck == 0) {
  //     console.log("小版本相同 进入登陆界面")
  //     return;
  // }
  // //拼接远程资源的下载地址
  // let scripturl = "远程服务器";
  // this._modifyAppLoadUrlForManifestFile(scripturl, this.mainifestUrl.nativeUrl);
  // }

  /**
   * 修改.manifest文件,如果有缓存则比较缓存的版本和应用包的版本，取较高者 热更，如果没有缓存则下载远程的版本文件 取版本号，这里统一修改地址为
   * 远程地址，不管 如何变化 都是从最新的地址下载版本文件。这里远程
   * @param {新的升级包地址} newAppHotUpdateUrl
   * @param {本地project.manifest文件地址} localManifestPath
   */
  _modifyAppLoadUrlForManifestFile(newAppHotUpdateUrl, localManifestPath) {
    if (!cc.sys.isNative) return;
    let isWritten = false;
    if (
      jsb.fileUtils.isFileExist(
        jsb.fileUtils.getWritablePath() + "plane/project.manifest"
      )
    ) {
      let storagePath = this.getRootPath();
      console.log("有下载的manifest文件", storagePath);
      let loadManifest = jsb.fileUtils.getStringFromFile(
        storagePath + "/project.manifest"
      );
      let manifestObject = JSON.parse(loadManifest);
      manifestObject.packageUrl = newAppHotUpdateUrl;
      manifestObject.remoteManifestUrl =
        manifestObject.packageUrl + "project.manifest";
      manifestObject.remoteVersionUrl =
        manifestObject.packageUrl + "version.manifest";
      let afterString = JSON.stringify(manifestObject);
      isWritten = jsb.fileUtils.writeStringToFile(
        afterString,
        storagePath + "/project.manifest"
      );
    } else {
      /**
       * 执行到这里说明App之前没有进行过热更，所以不存在热更的plane文件夹。
       */

      /**
       * plane文件夹不存在的时候，我们就主动创建“plane”文件夹，并将打包时候的project.manifest文件中升级包地址修改后，存放到“plane”文件夹下面。
       */
      let initializedManifestPath = this.getRootPath();
      if (!jsb.fileUtils.isDirectoryExist(initializedManifestPath)) {
        jsb.fileUtils.createDirectory(initializedManifestPath);
      }
      //修改原始manifest文件
      let originManifestPath = localManifestPath;
      let originManifest = jsb.fileUtils.getStringFromFile(originManifestPath);
      let originManifestObject = JSON.parse(originManifest);
      originManifestObject.packageUrl = newAppHotUpdateUrl;
      originManifestObject.remoteManifestUrl =
        originManifestObject.packageUrl + "project.manifest";
      originManifestObject.remoteVersionUrl =
        originManifestObject.packageUrl + "version.manifest";

      let afterString = JSON.stringify(originManifestObject);
      isWritten = jsb.fileUtils.writeStringToFile(
        afterString,
        initializedManifestPath + "/project.manifest"
      );
    }
    console.log("Written Status : ", isWritten);
  }
}
