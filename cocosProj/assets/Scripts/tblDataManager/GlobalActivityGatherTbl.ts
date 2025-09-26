import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class GlobalActivityGatherTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**类型*/
	public Type :number;
	/**礼包Id*/
	public pakageIds :number[]=[];
	/**活动代码*/
	public ActivityCode :number;
	/**活动物品*/
	public Item :number;
	/**当期角色*/
	public Employee :number;
	/**banner图片*/
	public BannerImg :string;
	/**主场景入口图片*/
	public EntranceImg :string;
	/**活动物品提示*/
	public Tip :string;
	/**活动物品提示*/
	public text1 :string;
	/**通过游戏获得最大的道具值*/
	public Max :number;
	/**全部礼包可以购买或者兑换最大值*/
	public MaxBuy :number;
	/**活动时间(新人活动)*/
	public Time :string[]=[];
	/**描述*/
	public ActivityGatherDes :string[]=[];
	/**描述*/
	public text2 :string[]=[];
	/**时间描述*/
	public TimeStr :string[]=[];
	/**咸鱼之王权重*/
	public Weight_1 :number[]=[];
	/**外敌入侵权重*/
	public Weight_2 :number[]=[];
	/**地鼠订单权重*/
	public Weight_3 :number[]=[];
	/**老板订单权重*/
	public Weight_4 :number[]=[];
	/**蜗牛订单权重*/
	public Weight_5 :number[]=[];
	/**古井挖矿权重*/
	public Weight_6 :number[]=[];
	/**打小偷权重*/
	public Weight_7 :number[]=[];
	/**捡垃圾权重*/
	public Weight_8 :number[]=[];
	/**竞技场挑战权重*/
	public Weight_9 :number[]=[];
	/**雷达玩法权重*/
	public Weight_10 :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Type=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.pakageIds.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.ActivityCode=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Item=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Employee=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.BannerImg=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.EntranceImg=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.Tip=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.text1=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.Max=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.MaxBuy=parseInt(strs[11]);
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Time.push(ss[i]);
			}
		}
		
		if(str[13]!=null)
		{
			
			var ss :string[] = strs[13].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ActivityGatherDes.push(ss[i]);
			}
		}
		
		if(str[14]!=null)
		{
			
			var ss :string[] = strs[14].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text2.push(ss[i]);
			}
		}
		
		if(str[15]!=null)
		{
			
			var ss :string[] = strs[15].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TimeStr.push(ss[i]);
			}
		}
		
		if(str[16]!=null)
		{
			
			var ss :string[] = strs[16].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_1.push(parseInt(ss[i]));
			}
		}
		
		if(str[17]!=null)
		{
			
			var ss :string[] = strs[17].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_2.push(parseInt(ss[i]));
			}
		}
		
		if(str[18]!=null)
		{
			
			var ss :string[] = strs[18].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_3.push(parseInt(ss[i]));
			}
		}
		
		if(str[19]!=null)
		{
			
			var ss :string[] = strs[19].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_4.push(parseInt(ss[i]));
			}
		}
		
		if(str[20]!=null)
		{
			
			var ss :string[] = strs[20].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_5.push(parseInt(ss[i]));
			}
		}
		
		if(str[21]!=null)
		{
			
			var ss :string[] = strs[21].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_6.push(parseInt(ss[i]));
			}
		}
		
		if(str[22]!=null)
		{
			
			var ss :string[] = strs[22].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_7.push(parseInt(ss[i]));
			}
		}
		
		if(str[23]!=null)
		{
			
			var ss :string[] = strs[23].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_8.push(parseInt(ss[i]));
			}
		}
		
		if(str[24]!=null)
		{
			
			var ss :string[] = strs[24].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_9.push(parseInt(ss[i]));
			}
		}
		
		if(str[25]!=null)
		{
			
			var ss :string[] = strs[25].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight_10.push(parseInt(ss[i]));
			}
		}
	}


	public create():GlobalActivityGatherTbl
	{
		return new GlobalActivityGatherTbl();
	}
}