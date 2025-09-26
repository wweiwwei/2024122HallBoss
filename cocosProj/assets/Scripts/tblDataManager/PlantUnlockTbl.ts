import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class PlantUnlockTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public name :string;
	/**名称*/
	public text1 :string;
	/**缩略图*/
	public icon :string;
	/**预制体*/
	public prefab :string;
	/**图片偏移量*/
	public imgOffset :number[]=[];
	/**大小*/
	public area :number[]=[];
	/**装饰物编号*/
	public decorationCode :number;
	/**建造物类型*/
	public Type :number;
	/**前置条件*/
	public Precondition :number;
	/**解锁称号*/
	public unlicklv :number;
	/**解锁条件*/
	public unlickCondition :number[]=[];
	/**材料返还，目前只支持温暖的小窝的返还*/
	public materialReturn :number[]=[];
	/**建筑buff*/
	public buff :number[]=[];
	/**建筑buff文本*/
	public buffText :string[]=[];
	/**建筑buff文本*/
	public text2 :string[]=[];
	/**详情文本*/
	public description :string;
	/**详情文本*/
	public text3 :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text1=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.icon=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.prefab=strs[4];
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.imgOffset.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.area.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			this.decorationCode=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Type=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Precondition=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.unlicklv=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.unlickCondition.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.materialReturn.push(parseInt(ss[i]));
			}
		}
		
		if(str[13]!=null)
		{
			
			var ss :string[] = strs[13].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buff.push(parseInt(ss[i]));
			}
		}
		
		if(str[14]!=null)
		{
			
			var ss :string[] = strs[14].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buffText.push(ss[i]);
			}
		}
		
		if(str[15]!=null)
		{
			
			var ss :string[] = strs[15].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text2.push(ss[i]);
			}
		}
		
		if(str[16]!=null)
		{
			this.description=strs[16];
		}
		
		if(str[17]!=null)
		{
			this.text3=strs[17];
		}
	}


	public create():PlantUnlockTbl
	{
		return new PlantUnlockTbl();
	}
}