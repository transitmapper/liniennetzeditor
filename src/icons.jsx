import React from "react";
import {Button,Tooltip} from "@fluentui/react-components";
/* Schaltfläche nur mit Icon (einheitlich 16 px) und Tooltip */
export const IB=({icon:I,tip,...p})=><Tooltip content={tip} relationship="label"><Button size="small" icon={<I/>} {...p}/></Tooltip>;
