import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeAttrTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**员工ID*/
	public EmployeeId :number;
	/**员工等级*/
	public Level :number;
	/**升级经验值*/
	public Require :number;
	/**体力*/
	public Power :number;
	/**力量*/
	public Strength :number;
	/**智力*/
	public Wit :number;
	/**速度*/
	public Speed :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.EmployeeId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Level=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Require=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Power=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Strength=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Wit=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Speed=parseInt(strs[7]);
		}
	}


	public create():EmployeeAttrTbl
	{
		return new EmployeeAttrTbl();
	}
}