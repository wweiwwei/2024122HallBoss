import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarMapTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**格子编号*/
	public grid :number[]=[];
	/**屏数*/
	public screen :number;
	/**装饰*/
	public decoration :string;
	/**地块*/
	public land :string;
	/**可刷新事件*/
	public event :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.grid.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.screen=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.decoration=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.land=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.event=parseInt(strs[5]);
		}
	}


	public create():RadarMapTbl
	{
		return new RadarMapTbl();
	}
}