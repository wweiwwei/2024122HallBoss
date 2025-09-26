import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SurmountTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**等级*/
	public Lv :number;
	/**员工品质*/
	public EmployeeQuality :number;
	/**攻击*/
	public Attack :number;
	/**生命*/
	public Max_Life :number;
	/**暴击*/
	public Crit :number;
	/**暴击减少*/
	public Crit_Immune :number;
	/**暴伤*/
	public Crit_Damage :number;
	/**暴伤减少*/
	public Crit_Resistance :number;
	/**闪避*/
	public Agility :number;
	/**命中*/
	public Hit :number;
	/**突破消耗*/
	public Consume :number;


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
			this.Attack=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Max_Life=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Crit=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Crit_Immune=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Crit_Damage=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Crit_Resistance=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Agility=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.Hit=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.Consume=parseInt(strs[11]);
		}
	}


	public create():SurmountTbl
	{
		return new SurmountTbl();
	}
}