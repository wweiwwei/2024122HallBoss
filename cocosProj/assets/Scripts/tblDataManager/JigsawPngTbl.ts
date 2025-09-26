import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class JigsawPngTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**标记*/
	public Index :number;
	/**消耗虎年货币*/
	public Cost :number;
	/**图片名字*/
	public PngName :string;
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
			this.Cost=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.PngName=strs[3];
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RewardCount.push(parseInt(ss[i]));
			}
		}
	}


	public create():JigsawPngTbl
	{
		return new JigsawPngTbl();
	}
}