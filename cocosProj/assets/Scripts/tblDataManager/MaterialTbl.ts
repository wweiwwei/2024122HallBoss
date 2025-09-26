import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MaterialTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**材料名称*/
	public Name :string;
	/**材料名称*/
	public text1 :string;
	/**材料图片*/
	public Image :string;
	/**类型*/
	public Type :number;
	/**质量*/
	public Quality :number;
	/**解锁条件*/
	public Condition :number[]=[];
	/**餐厅等级*/
	public FacilityLevel :number[]=[];
	/**售价*/
	public Price :number;
	/**描述*/
	public Description :string;
	/**描述*/
	public text2 :string;
	/**描述x字段*/
	public DescriptionX :string;
	/**描述x字段*/
	public text3 :string;
	/**描述y字段*/
	public DescriptionY :string;
	/**描述y字段*/
	public test4 :string;
	/**解锁员工*/
	public EmployeeId :number;
	/**合成*/
	public Comp :number[]=[];
	/**合成,但是指可以合成的目标*/
	public CompReverse :number[]=[];
	/**可选奖励*/
	public SelectableReward :number[]=[];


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
			this.Image=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Type=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Quality=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Condition.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.FacilityLevel.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.Price=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Description=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.text2=strs[10];
		}
		
		if(str[11]!=null)
		{
			this.DescriptionX=strs[11];
		}
		
		if(str[12]!=null)
		{
			this.text3=strs[12];
		}
		
		if(str[13]!=null)
		{
			this.DescriptionY=strs[13];
		}
		
		if(str[14]!=null)
		{
			this.test4=strs[14];
		}
		
		if(str[15]!=null)
		{
			this.EmployeeId=parseInt(strs[15]);
		}
		
		if(str[16]!=null)
		{
			
			var ss :string[] = strs[16].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Comp.push(parseInt(ss[i]));
			}
		}
		
		if(str[17]!=null)
		{
			
			var ss :string[] = strs[17].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.CompReverse.push(parseInt(ss[i]));
			}
		}
		
		if(str[18]!=null)
		{
			
			var ss :string[] = strs[18].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.SelectableReward.push(parseInt(ss[i]));
			}
		}
	}


	public create():MaterialTbl
	{
		return new MaterialTbl();
	}
}