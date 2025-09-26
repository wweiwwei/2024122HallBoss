import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SurmountConsumeTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**等级*/
	public Lv :number;
	/**员工品质*/
	public EmployeeQuality :number;
	/**攻击升级消耗*/
	public AttackConsume :number;
	/**生命升级消耗*/
	public Max_LifeConsume :number;
	/**暴击升级消耗*/
	public CritConsume :number;
	/**暴击减少升级消耗*/
	public Crit_ImmuneConsume :number;
	/**爆伤升级消耗*/
	public Crit_DamageConsume :number;
	/**暴伤减少升级消耗*/
	public Crit_ResistanceConsume :number;
	/**闪避升级消耗*/
	public AgilityConsume :number;
	/**命中升级消耗*/
	public HitConsume :number;
	/**消耗金币*/
	public GoldConsume :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Lv=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.EmployeeQuality=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.AttackConsume=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Max_LifeConsume=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.CritConsume=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Crit_ImmuneConsume=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Crit_DamageConsume=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Crit_ResistanceConsume=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.AgilityConsume=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.HitConsume=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.GoldConsume=parseInt(strs[11]);
		}
	}


	public create():SurmountConsumeTbl
	{
		return new SurmountConsumeTbl();
	}
}