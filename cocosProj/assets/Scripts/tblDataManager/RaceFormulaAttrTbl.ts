import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceFormulaAttrTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**配方ID*/
	public FormulaID :number;
	/**配方名称*/
	public Name :string;
	/**配方名称*/
	public text :string;
	/**配方等级*/
	public Level :number;
	/**分数*/
	public Point :number;
	/**升级/解锁条件*/
	public Condition :number[]=[];
	/**制作时间（ms）*/
	public Time :number;
	/**合成材料表*/
	public InputMaterial :number[]=[];
	/**合成材料数量*/
	public InputQuantity :number[]=[];
	/**售价*/
	public Price :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.FormulaID=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Name=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.text=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Level=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Point=parseInt(strs[5]);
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
			this.Time=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.InputMaterial.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.InputQuantity.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			this.Price=parseInt(strs[10]);
		}
	}


	public create():RaceFormulaAttrTbl
	{
		return new RaceFormulaAttrTbl();
	}
}