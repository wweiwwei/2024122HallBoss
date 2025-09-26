import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeCollectionLevelRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**不读*/
	public id :number;
	/**图鉴等级*/
	public level :number;
	/**奖励*/
	public reward :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.level=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
	}


	public create():EmployeeCollectionLevelRewardTbl
	{
		return new EmployeeCollectionLevelRewardTbl();
	}
}