import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class LuckySpinTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名字(备注)*/
	public Name :string;
	/**奖励物品*/
	public reward :number[]=[];
	/**权重（和1k或者1w）*/
	public weight :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.weight=parseInt(strs[3]);
		}
	}


	public create():LuckySpinTbl
	{
		return new LuckySpinTbl();
	}
}