import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewYearjigsawTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**标记*/
	public Index :number;
	/**达到点亮数量*/
	public Achieve :number;
	/**奖励数量*/
	public RewardCount :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Index=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Achieve=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RewardCount.push(parseInt(ss[i]));
			}
		}
	}


	public create():NewYearjigsawTbl
	{
		return new NewYearjigsawTbl();
	}
}