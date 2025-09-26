import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatueItemTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**神像名称*/
	public Name :string;
	/**神像名称*/
	public text1 :string;
	/**图片资源*/
	public Img :string;
	/**icon图片*/
	public SmailImg :string;
	/**BUFF类型*/
	public BuffType :number;
	/**Buff目标Id*/
	public BuffTargetId :number;
	/**加成类型*/
	public ValueType :number;
	/**加成数值*/
	public BuffValue :number[]=[];
	/**Buff描述(替换xxx_1)*/
	public BuffDescription :string;
	/**Buff描述(替换xxx_1)*/
	public text2 :string;
	/**道具介绍*/
	public Products :string;
	/**道具介绍*/
	public text3 :string;
	/**消耗金币(旧)*/
	public oldMakeRequireCoin :number;
	/**消耗金币*/
	public makeRequireCoin :number;
	/**制作消耗材料*/
	public makeRequireItems :number[]=[];
	/**配方解锁所需神像等级*/
	public unlockLevel :number;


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
			this.SmailImg=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.BuffType=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.BuffTargetId=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.ValueType=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BuffValue.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.BuffDescription=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.text2=strs[10];
		}
		
		if(str[11]!=null)
		{
			this.Products=strs[11];
		}
		
		if(str[12]!=null)
		{
			this.text3=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.oldMakeRequireCoin=parseInt(strs[13]);
		}
		
		if(str[14]!=null)
		{
			this.makeRequireCoin=parseInt(strs[14]);
		}
		
		if(str[15]!=null)
		{
			
			var ss :string[] = strs[15].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.makeRequireItems.push(parseInt(ss[i]));
			}
		}
		
		if(str[16]!=null)
		{
			this.unlockLevel=parseInt(strs[16]);
		}
	}


	public create():StatueItemTbl
	{
		return new StatueItemTbl();
	}
}