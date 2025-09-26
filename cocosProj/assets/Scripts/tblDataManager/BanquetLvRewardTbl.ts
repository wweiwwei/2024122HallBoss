import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BanquetLvRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**等级*/
	public Lv :number;
	/**到达等级所需经验*/
	public Exp :number;
	/**奖励*/
	public Reward :number[]=[];
	/**不同等级下的图片*/
	public Img :string;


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
			this.Exp=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.Img=strs[4];
		}
	}


	public create():BanquetLvRewardTbl
	{
		return new BanquetLvRewardTbl();
	}
}