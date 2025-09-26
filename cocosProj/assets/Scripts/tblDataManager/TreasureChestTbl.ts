import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class TreasureChestTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**宝箱名称*/
	public Name :string;
	/**宝箱名称*/
	public text1 :string;
	/**图片资源*/
	public Img :string;
	/**开启所需时间*/
	public OpenTime :number;
	/**直接开启所需钻石*/
	public OpenDiamond :number;
	/**品质*/
	public Quality :number;
	/**奖励描述文本*/
	public RewardText :string[]=[];
	/**奖励描述文本*/
	public text2 :string[]=[];
	/**对应资源*/
	public RewardPng :string[]=[];
	/**金币奖励*/
	public Coin :number[]=[];
	/**钻石奖励*/
	public Diamond :number[]=[];
	/**图鉴奖励*/
	public Collection :number[]=[];
	/**材料独立概率*/
	public MaterialProbability :number[]=[];
	/**材料奖励Id*/
	public MaterialId :number[]=[];
	/**材料奖励最小数量*/
	public MaterialMin :number[]=[];
	/**材料奖励最大数量*/
	public MaterialMax :number[]=[];
	/**描述*/
	public Description :string;
	/**描述*/
	public text3 :string;
	/**宝箱积分*/
	public Point :number;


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
			this.text1=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Img=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.OpenTime=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.OpenDiamond=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Quality=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RewardText.push(ss[i]);
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text2.push(ss[i]);
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RewardPng.push(ss[i]);
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Coin.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Diamond.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Collection.push(parseInt(ss[i]));
			}
		}
		
		if(str[13]!=null)
		{
			
			var ss :string[] = strs[13].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MaterialProbability.push(parseInt(ss[i]));
			}
		}
		
		if(str[14]!=null)
		{
			
			var ss :string[] = strs[14].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MaterialId.push(parseInt(ss[i]));
			}
		}
		
		if(str[15]!=null)
		{
			
			var ss :string[] = strs[15].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MaterialMin.push(parseInt(ss[i]));
			}
		}
		
		if(str[16]!=null)
		{
			
			var ss :string[] = strs[16].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MaterialMax.push(parseInt(ss[i]));
			}
		}
		
		if(str[17]!=null)
		{
			this.Description=strs[17];
		}
		
		if(str[18]!=null)
		{
			this.text3=strs[18];
		}
		
		if(str[19]!=null)
		{
			this.Point=parseInt(strs[19]);
		}
	}


	public create():TreasureChestTbl
	{
		return new TreasureChestTbl();
	}
}