package com.handsome.game.player

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.MessageProtocol.MessageFromClient.NotifyMessage
import com.handsome.game.player.PlayerDataManager.Avatar
import com.handsome.game.player.generated.{CacheHandler, MgrListInit, RequestHandler}
import com.handsome.game.player.manager._
import com.handsome.game.util.{DateUtil, JsonUtil}
import org.slf4j.{Logger, LoggerFactory}

import scala.collection.mutable

class PlayerDataManager(val playerId: Int, saveData: JsonNode) {

    // 所有manager应该按照初始化时的依赖关系进行排序
    val timeManager: TimeManager = new TimeManager(this, saveData)
    val gmManager: GMManager = new GMManager(this, saveData)
    val chargeManager: ChargeManager = new ChargeManager(this, saveData)
    val cumulativeRechargeManager: CumulativeRechargeManager = new CumulativeRechargeManager(this, saveData)
    val knapsackManager: KnapsackManager = new KnapsackManager(this, saveData)
    val missionManager: MissionManager = new MissionManager(this, saveData)
    val skinManager: SkinManager = new SkinManager(this, saveData)
    val facilityManager: FacilityManager = new FacilityManager(this, saveData)
    val formulaManager: FormulaManager = new FormulaManager(this, saveData)
    val employeeManager: EmployeeManager = new EmployeeManager(this, saveData)
    val dailyManager: DailyManager = new DailyManager(this, saveData)
    val cardPoolManager: CardPoolManager = new CardPoolManager(this, saveData)
    val collectionManager: CollectionManager = new CollectionManager(this, saveData)
    val treasureChestManager: TreasureChestManager = new TreasureChestManager(this, saveData)

    private val mgrList: Array[BaseManager[BaseGameData]] = MgrListInit.getMgrList(this)

    private var hasInit = false
    private def init(): Unit = {
        // 初始化数据
        mgrList.foreach(_.initData())
        mgrList.foreach(_.postInit())
        // 初始化完成,尝试刷新日常
        tryRefreshDaily()
        // 进行一次tick
        onTick()
        hasInit = true
    }
    init()

    val log: Logger = LoggerFactory.getLogger(playerId.toString)
    val playerGroup: Int = 99
    var avatar: Avatar = Avatar("1", 0, 0)

    /** 当前时间戳 */
    def now: Long = System.currentTimeMillis() + timeManager.offset
    private val _refreshMap: mutable.HashMap[String, Set[Any]] = mutable.HashMap.empty

    /** 刷新客户端的缓存 */
    def emit(p: UpdateKey): Unit = {
        if (!hasInit) return
        val path = p.path
        _refreshMap.put(path, Set.empty)
    }
    /** 部分刷新客户端的缓存 */
    def emit(p: PartialUpdateKey, key: Any): Unit = {
        if (!hasInit) return
        val path = p.path
        _refreshMap.get(path) match {
            case Some(e) => _refreshMap.put(path, e + key)
            case None => _refreshMap.put(path, Set(key))
        }
    }
    /** 部分刷新客户端的缓存 */
    def emit(p: PartialUpdateKey, keySet: Iterable[Any]): Unit = {
        if (!hasInit) return
        val path = p.path
        _refreshMap.get(path) match {
            case Some(e) => _refreshMap.put(path, e.concat(keySet))
            case None => _refreshMap.put(path, keySet.toSet)
        }
    }

    private def tryRefreshDaily(): Unit = {
        if (DateUtil.isNextDay(now, dailyManager.getDayStamp)) {
            dailyManager.setDayStamp(now)
            mgrList.foreach(_.dailyRefresh())
        }
    }

    private val cacheHandler = new CacheHandler(this)
    private def onCacheRefresh(path: String, partial: Boolean, keySet: Set[Any] = Set.empty): NotifyMessage = {
        cacheHandler.handle(path, partial, keySet)
    }

    def onClientRequest(path: String, param: Map[String, Any]): Any = {
        // 尝试刷新日常
        tryRefreshDaily()
        val res = RequestHandler.handle(this, path, param)
        if (res == ()) null else res
    }
    def onPartialRefresh(): Iterable[NotifyMessage] = {
        val res = _refreshMap.map(e => onCacheRefresh(e._1, partial = true, e._2))
        _refreshMap.clear()
        res
    }
    def onCompleteRefresh(keys: Iterable[String]): Iterable[NotifyMessage] = {
        keys.map(k => onCacheRefresh(k, partial = false, Set.empty))
    }
    def onTick(): Unit = mgrList.foreach(_.tick())
    def onGetSaveDataJsonString: String = JsonUtil.stringify(mgrList.map(_.getJson).toMap)

}

object PlayerDataManager {
    case class Avatar(playerName: String, playerIcon: Int, headFrame: Int)


}
