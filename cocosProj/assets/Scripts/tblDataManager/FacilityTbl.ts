import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class FacilityTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**设施名字*/
	public Name :string;
	/**设施名字*/
	public text1 :string;
	/**预制体*/
	public Prefab :string[]=[];
	/**图标名字*/
	public Image :string;
	/**设施类型*/
	public Type :number;
	/**占地*/
	public Area :number;
	/**解锁等级*/
	public UnlockLevel :number;
	/**额外解锁条件*/
	public Condition :number[]=[];
	/**制作标签图片*/
	public TagImg :string;
	/**配方表*/
	public Formula :number[]=[];
	/**描述*/
	public Description :string;
	/**描述*/
	public text2 :string;
	/**排序*/
	public ZIndex :number;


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
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Prefab.push(ss[i]);
			}
		}
		
		if(str[4]!=null)
		{
			this.Image=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.Type=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Area=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.UnlockLevel=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Condition.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.TagImg=strs[9];
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Formula.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			this.Description=strs[11];
		}
		
		if(str[12]!=null)
		{
			this.text2=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.ZIndex=parseInt(strs[13]);
		}
	}


	public create():FacilityTbl
	{
		return new FacilityTbl();
	}
}