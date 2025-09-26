import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeStatueSlotTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**员工神像物品格解锁*/
	public statueSlot :number;
	/**员工等级*/
	public unlockLv :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.statueSlot=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.unlockLv=parseInt(strs[2]);
		}
	}


	public create():EmployeeStatueSlotTbl
	{
		return new EmployeeStatueSlotTbl();
	}
}